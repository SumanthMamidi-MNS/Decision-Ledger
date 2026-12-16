// Runs the labelled evaluation set through the real service logic with
// in-memory fakes for Jira and storage. Used by `npm run eval` and a test.

import { createService } from '../src/service.js';
import { SETTLED } from './demo-data.mjs';
import { EVAL_SET } from './eval-set.mjs';

function buildIssues(cases) {
  const issues = {};
  SETTLED.forEach((item, i) => {
    const key = `DL-${i + 1}`;
    issues[key] = {
      key,
      summary: item.summary,
      description: item.description,
      status: 'Done',
      sources: [
        { type: 'description', id: key, text: item.description, author: 'PM', at: '2026-10-01' },
        ...item.comments.map((c, j) => ({ type: 'comment', id: `${i}-${j}`, text: c, author: 'Lead', at: '2026-10-02' })),
      ],
    };
  });
  cases.forEach((c, i) => {
    const key = `EV-${i + 1}`;
    issues[key] = { key, summary: c.summary, description: c.description, status: 'To Do', sources: [] };
  });
  return issues;
}

const pct = (num, den) => (den === 0 ? 'n/a' : `${((100 * num) / den).toFixed(0)}%`);

/** @returns {Promise<{rows: object[], metrics: object}>} */
export async function runEval(cases = EVAL_SET) {
  const issues = buildIssues(cases);
  const db = new Map();
  const warned = new Set();
  const comments = [];
  const service = createService({
    loadIssueWithSources: async (k) => issues[k] ?? null,
    recentIssueKeys: async () => Object.keys(issues).filter((k) => k.startsWith('DL-')),
    getBaseUrl: async () => '',
    addComment: async (key, body) => comments.push({ key, body }),
    buildWarning: (decisions) => decisions,
    store: {
      decisionId: (k, t, s, q) => `${k}|${s}|${q}`,
      saveDecision: async (d) => (db.has(d.id) ? false : (db.set(d.id, d), true)),
      listDecisions: async () => [...db.values()],
      wasWarned: async (k) => warned.has(k),
      markWarned: async (k) => warned.add(k),
    },
  });
  await service.scanProject('DL');

  const rows = [];
  for (const [i, c] of cases.entries()) {
    const key = `EV-${i + 1}`;
    const related = await service.relatedToIssue(key);
    const result = await service.warnOnNewIssue(key);
    rows.push({
      ...c,
      key,
      top: related.related[0]?.issueKey ?? null,
      topScore: related.related[0]?.score ?? 0,
      warned: result.warned,
      warnedAbout: result.warned ? result.decisions : [],
    });
  }

  const conflicts = rows.filter((r) => r.kind === 'conflict');
  const others = rows.filter((r) => r.kind !== 'conflict');
  const alerts = rows.filter((r) => r.warned);
  const correctAlerts = alerts.filter((r) => r.kind === 'conflict' && r.warnedAbout.includes(r.expect));
  const caught = conflicts.filter((r) => r.warned && r.warnedAbout.includes(r.expect));
  const topRight = conflicts.filter((r) => r.top === r.expect);
  const falseAlarms = others.filter((r) => r.warned);

  const metrics = {
    cases: rows.length,
    conflicts: conflicts.length,
    alertsFired: alerts.length,
    alertPrecision: alerts.length ? correctAlerts.length / alerts.length : 1,
    alertRecall: conflicts.length ? caught.length / conflicts.length : 1,
    panelTop1: conflicts.length ? topRight.length / conflicts.length : 1,
    falseAlarmRate: others.length ? falseAlarms.length / others.length : 0,
    summary: {
      alertPrecision: `${pct(correctAlerts.length, alerts.length)} (${correctAlerts.length}/${alerts.length})`,
      alertRecall: `${pct(caught.length, conflicts.length)} (${caught.length}/${conflicts.length})`,
      panelTop1: `${pct(topRight.length, conflicts.length)} (${topRight.length}/${conflicts.length})`,
      falseAlarms: `${pct(falseAlarms.length, others.length)} (${falseAlarms.length}/${others.length})`,
    },
  };
  return { rows, metrics };
}
