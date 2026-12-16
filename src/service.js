// Use-cases shared by the issue panel and the Rovo actions.
// Jira and storage access are injected so this module is unit-testable.

import { extractDecisions, parseSupersedes } from './core/extract.js';
import { checkQuote, verifyStatus, STATUS } from './core/verify.js';
import { tokenize, relevance, documentFrequency } from './core/text.js';

const MIN_SCORE = 0.12;
// Stricter bar for unprompted warnings on new issues (tuned on the demo scenario:
// real conflicts scored 0.27-0.47 with 4-6 shared terms, unrelated issues <= 0.13 with 2).
export const ALERT_MIN_SCORE = 0.2;
export const ALERT_MIN_TERMS = 3;

/**
 * @param {{
 *   loadIssueWithSources: (key: string) => Promise<any>,
 *   recentIssueKeys: (projectKey: string, max?: number) => Promise<string[]>,
 *   getBaseUrl: () => Promise<string>,
 *   store: { decisionId: Function, saveDecision: Function, listDecisions: Function,
 *            wasWarned?: Function, markWarned?: Function },
 *   addComment?: (issueKey: string, adfBody: object) => Promise<unknown>,
 *   buildWarning?: (decisions: object[]) => object,
 *   now?: () => string,
 * }} deps
 */
export function createService(deps) {
  const now = deps.now ?? (() => new Date().toISOString());
  const { store } = deps;

  function toDecision(issue, source, quote, recordedBy, method) {
    const supersedes = parseSupersedes(quote);
    return {
      id: store.decisionId(issue.key, source.type, source.id, quote),
      issueKey: issue.key,
      issueSummary: issue.summary,
      sourceType: source.type,
      sourceId: source.id,
      quote,
      author: source.author,
      decidedAt: source.at,
      recordedAt: now(),
      recordedBy: recordedBy ?? null,
      method,
      supersedes: supersedes && supersedes !== issue.key ? supersedes : null,
    };
  }

  /** Re-checks decisions against current Jira content; fetches each issue once per cache. */
  async function verifyAll(decisions, cache) {
    const baseUrl = await deps.getBaseUrl();
    const out = [];
    for (const d of decisions) {
      if (!cache.has(d.issueKey)) cache.set(d.issueKey, await deps.loadIssueWithSources(d.issueKey));
      const issue = cache.get(d.issueKey);
      const source = issue?.sources.find((s) => s.type === d.sourceType && s.id === d.sourceId);
      out.push({
        ...d,
        status: verifyStatus(d.quote, source ? source.text : null),
        url: baseUrl ? `${baseUrl}/browse/${d.issueKey}` : '',
      });
    }
    return out;
  }

  /**
   * Verified status plus supersession: a decision is "superseded" when a later
   * decision, itself still verified, says it replaces the decision's issue.
   * @param {object[]} decisions decisions to return
   * @param {object[]} all every recorded decision (to find replacements)
   */
  async function withStatus(decisions, all) {
    const cache = new Map();
    const replacements = new Map();
    for (const r of await verifyAll(all.filter((d) => d.supersedes), cache)) {
      if (r.status !== STATUS.VERIFIED) continue;
      const list = replacements.get(r.supersedes) ?? [];
      list.push(r);
      replacements.set(r.supersedes, list);
    }
    return (await verifyAll(decisions, cache)).map((d) => {
      const by = (replacements.get(d.issueKey) ?? []).find(
        (r) => r.issueKey !== d.issueKey && String(r.decidedAt) >= String(d.decidedAt),
      );
      return by
        ? { ...d, status: STATUS.SUPERSEDED, supersededBy: { issueKey: by.issueKey, quote: by.quote, url: by.url } }
        : d;
    });
  }

  function rank(queryText, decisions, { excludeIssue } = {}) {
    const docs = decisions.map((d) => tokenize(`${d.quote} ${d.issueSummary}`));
    const df = documentFrequency(docs);
    const q = tokenize(queryText);
    return decisions
      .map((d, i) => ({ d, ...relevance(q, docs[i], df, decisions.length) }))
      .filter((r) => r.d.issueKey !== excludeIssue && r.score >= MIN_SCORE && r.matched.length > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => ({ ...r.d, score: Number(r.score.toFixed(3)), matchedTerms: r.matched }));
  }

  return {
    /** Scans recent issues of a project and stores every decision sentence found. */
    async scanProject(projectKey, { maxIssues = 50, recordedBy } = {}) {
      const keys = await deps.recentIssueKeys(projectKey, maxIssues);
      let found = 0;
      let added = 0;
      for (const key of keys) {
        const issue = await deps.loadIssueWithSources(key);
        if (!issue) continue;
        for (const source of issue.sources) {
          for (const quote of extractDecisions(source.text)) {
            found += 1;
            if (await store.saveDecision(toDecision(issue, source, quote, recordedBy, 'scan'))) {
              added += 1;
            }
          }
        }
      }
      return { projectKey, issuesScanned: keys.length, decisionsFound: found, decisionsAdded: added };
    },

    /** Records a decision only if the quote is verbatim in the issue or its comments. */
    async recordDecision(issueKey, quote, { recordedBy } = {}) {
      const issue = await deps.loadIssueWithSources(issueKey);
      if (!issue) return { ok: false, reason: `Issue ${issueKey} was not found.` };
      const all = issue.sources.map((s) => s.text).join('\n');
      const check = checkQuote(quote, all);
      if (!check.ok) return check;
      const source = issue.sources.find((s) => checkQuote(quote, s.text).ok);
      if (!source) {
        return { ok: false, reason: 'Quote spans more than one comment; quote a single sentence.' };
      }
      const decision = toDecision(issue, source, quote.trim(), recordedBy, 'manual');
      const created = await store.saveDecision(decision);
      return { ok: true, created, decision: { ...decision, status: STATUS.VERIFIED } };
    },

    /** Decisions related to an issue, plus decisions recorded on the issue itself. */
    async relatedToIssue(issueKey, { limit = 5 } = {}) {
      const issue = await deps.loadIssueWithSources(issueKey);
      if (!issue) return null;
      const decisions = await store.listDecisions();
      const ranked = rank(`${issue.summary} ${issue.summary} ${issue.description}`, decisions, {
        excludeIssue: issue.key,
      }).slice(0, limit);
      const own = decisions.filter((d) => d.issueKey === issue.key);
      return {
        issue: { key: issue.key, summary: issue.summary, status: issue.status, description: issue.description },
        related: await withStatus(ranked, decisions),
        recordedHere: await withStatus(own, decisions),
        totalDecisions: decisions.length,
      };
    },

    /**
     * Called when an issue is created: if it likely conflicts with verified past
     * decisions, posts one warning comment (at most once per issue).
     */
    async warnOnNewIssue(issueKey) {
      if (await store.wasWarned(issueKey)) return { warned: false, reason: 'already-warned' };
      const data = await this.relatedToIssue(issueKey, { limit: 3 });
      if (!data) return { warned: false, reason: 'issue-not-found' };
      const conflicts = data.related.filter(
        (d) => d.status === STATUS.VERIFIED && d.score >= ALERT_MIN_SCORE && d.matchedTerms.length >= ALERT_MIN_TERMS,
      );
      if (conflicts.length === 0) return { warned: false, reason: 'no-conflict' };
      await deps.addComment(issueKey, deps.buildWarning(conflicts));
      await store.markWarned(issueKey);
      return { warned: true, decisions: conflicts.map((d) => d.issueKey) };
    },

    /** All decisions recorded in a project, re-verified, needing-attention first. */
    async listProject(projectKey) {
      const prefix = `${projectKey}-`;
      const all = await store.listDecisions();
      const decisions = all.filter((d) => d.issueKey.startsWith(prefix));
      const order = { [STATUS.MISSING]: 0, [STATUS.STALE]: 1, [STATUS.VERIFIED]: 2, [STATUS.SUPERSEDED]: 3 };
      return (await withStatus(decisions, all)).sort(
        (a, b) => order[a.status] - order[b.status] || String(b.decidedAt).localeCompare(String(a.decidedAt)),
      );
    },

    /** Free-text search over decisions. */
    async search(query, { limit = 8 } = {}) {
      const decisions = await store.listDecisions();
      return withStatus(rank(query, decisions).slice(0, limit), decisions);
    },
  };
}
