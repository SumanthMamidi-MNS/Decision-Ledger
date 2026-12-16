// Rovo action handlers (also exposed as MCP tools). Inputs arrive as top-level
// payload keys; the user's accountId comes from context, never from inputs.

import { service } from './app.js';

const clean = (v) => String(v ?? '').trim();
const issueKeyFrom = (payload) =>
  clean(payload?.issueKey).toUpperCase() || clean(payload?.context?.jira?.issueKey).toUpperCase();

/** Shape a decision for the agent: quote, source and status only. */
function brief(d) {
  return {
    status: d.status,
    quote: d.quote,
    issueKey: d.issueKey,
    issueSummary: d.issueSummary,
    source: d.sourceType === 'comment' ? `comment by ${d.author}` : `description by ${d.author}`,
    decidedAt: d.decidedAt,
    url: d.url,
    ...(d.matchedTerms ? { matchedTerms: d.matchedTerms } : {}),
    ...(d.supersededBy ? { replacedBy: d.supersededBy } : {}),
  };
}

export async function searchDecisionsAction(payload) {
  const query = clean(payload?.query);
  if (!query) return { error: 'Provide a topic to search for.' };
  const results = await service.search(query);
  return {
    query,
    count: results.length,
    note: 'Only decisions with status "verified" may be presented as current.',
    decisions: results.map(brief),
  };
}

export async function checkIssueAction(payload) {
  const issueKey = issueKeyFrom(payload);
  if (!issueKey) return { error: 'Provide an issue key, e.g. DL-12.' };
  const data = await service.relatedToIssue(issueKey, { limit: 6 });
  if (!data) return { error: `Issue ${issueKey} not found.` };
  return {
    issue: {
      key: data.issue.key,
      summary: data.issue.summary,
      status: data.issue.status,
      description: data.issue.description.slice(0, 3000),
    },
    relatedDecisions: data.related.map(brief),
    decisionsRecordedOnThisIssue: data.recordedHere.map(brief),
    note:
      'Judge each related decision: does the issue agree with it, contradict it, or is it unrelated? ' +
      'Quote both sides. Ignore decisions whose status is not "verified" except to warn.',
  };
}

export async function recordDecisionAction(payload, context) {
  const issueKey = issueKeyFrom(payload);
  const quote = clean(payload?.quote);
  if (!issueKey || !quote) return { ok: false, reason: 'Provide both issueKey and the exact quote.' };
  const result = await service.recordDecision(issueKey, quote, {
    recordedBy: context?.principal?.accountId ?? context?.accountId ?? null,
  });
  return result.ok
    ? { ok: true, alreadyRecorded: !result.created, decision: brief(result.decision) }
    : result;
}

export async function scanProjectAction(payload, context) {
  const projectKey = clean(payload?.projectKey).toUpperCase() || clean(payload?.context?.jira?.projectKey);
  if (!projectKey) return { error: 'Provide a project key.' };
  return service.scanProject(projectKey, {
    recordedBy: context?.principal?.accountId ?? context?.accountId ?? null,
  });
}
