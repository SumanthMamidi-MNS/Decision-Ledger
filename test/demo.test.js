// End-to-end check of the demo scenario against the real service logic:
// every "new work" issue must surface the decision it contradicts, verified.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createService } from '../src/service.js';
import { SETTLED, NEW_WORK } from '../scripts/demo-data.mjs';

const EXPECTED = [
  /SSO with our identity provider/,
  /standardise on PostgreSQL/,
  /Tuesday to Thursday/,
  /third-party trackers/,
];

function buildIssues() {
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
        ...item.comments.map((c, j) => ({ type: 'comment', id: `${i}${j}`, text: c, author: 'Lead', at: '2026-10-02' })),
      ],
    };
  });
  NEW_WORK.forEach((item, i) => {
    const key = `DL-${100 + i}`;
    issues[key] = { key, summary: item.summary, description: item.description, status: 'To Do', sources: [] };
  });
  return issues;
}

test('demo: scan finds one decision per settled issue that has one', async () => {
  const issues = buildIssues();
  const db = new Map();
  const service = createService({
    loadIssueWithSources: async (k) => issues[k] ?? null,
    recentIssueKeys: async () => Object.keys(issues),
    getBaseUrl: async () => '',
    store: {
      decisionId: (k, t, s, q) => `${k}|${s}|${q}`,
      saveDecision: async (d) => (db.has(d.id) ? false : (db.set(d.id, d), true)),
      listDecisions: async () => [...db.values()],
    },
  });

  const scan = await service.scanProject('DL');
  assert.equal(scan.decisionsAdded, 6, [...db.values()].map((d) => d.quote).join('\n'));

  for (const [i, pattern] of EXPECTED.entries()) {
    const res = await service.relatedToIssue(`DL-${100 + i}`);
    assert.ok(res.related.length > 0, `no related decision for ${NEW_WORK[i].summary}`);
    assert.match(res.related[0].quote, pattern, `wrong top decision for ${NEW_WORK[i].summary}`);
    assert.equal(res.related[0].status, 'verified');
  }
});
