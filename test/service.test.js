import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createService } from '../src/service.js';

// In-memory fakes for Jira and KVS.
function setup() {
  const issues = {
    'DL-1': {
      key: 'DL-1',
      summary: 'Choose login approach for customer portal',
      description: 'Options: passwords, magic links, SSO.',
      status: 'Done',
      sources: [
        { type: 'description', id: 'DL-1', text: 'Options: passwords, magic links, SSO.', author: 'Asha', at: '2026-10-01' },
        {
          type: 'comment',
          id: '101',
          text: 'After the security review, decision: all customer portal logins go through SSO, no passwords.',
          author: 'Ravi',
          at: '2026-10-03',
        },
      ],
    },
    'DL-2': {
      key: 'DL-2',
      summary: 'Deployment schedule',
      description: '',
      status: 'Done',
      sources: [
        { type: 'comment', id: '201', text: 'We agreed that production deploys happen only Tuesday to Thursday.', author: 'Meera', at: '2026-11-02' },
      ],
    },
    'DL-9': {
      key: 'DL-9',
      summary: 'Add password login form for partner portal logins',
      description: 'Partners want a simple password login.',
      status: 'To Do',
      sources: [],
    },
  };
  const db = new Map();
  const store = {
    decisionId: (k, t, s, q) => `decision:${k}:${t}:${s}:${q.length}`,
    saveDecision: async (d) => (db.has(d.id) ? false : (db.set(d.id, d), true)),
    listDecisions: async () => [...db.values()],
  };
  const service = createService({
    loadIssueWithSources: async (k) => structuredClone(issues[k] ?? null),
    recentIssueKeys: async () => Object.keys(issues),
    getBaseUrl: async () => 'https://example.atlassian.net',
    store,
    now: () => '2026-12-15T00:00:00Z',
  });
  return { service, issues, db };
}

test('scanProject extracts and stores decisions once', async () => {
  const { service, db } = setup();
  const first = await service.scanProject('DL');
  assert.deepEqual(first, { projectKey: 'DL', issuesScanned: 3, decisionsFound: 2, decisionsAdded: 2 });
  const second = await service.scanProject('DL');
  assert.equal(second.decisionsAdded, 0);
  assert.equal(db.size, 2);
});

test('relatedToIssue surfaces the conflicting SSO decision for a password issue', async () => {
  const { service } = setup();
  await service.scanProject('DL');
  const res = await service.relatedToIssue('DL-9');
  assert.equal(res.related[0].issueKey, 'DL-1');
  assert.equal(res.related[0].status, 'verified');
  assert.match(res.related[0].quote, /SSO, no passwords/);
  assert.equal(res.related[0].url, 'https://example.atlassian.net/browse/DL-1');
  assert.ok(!res.related.some((d) => d.issueKey === 'DL-2'));
});

test('editing the source comment marks the decision stale; deleting it marks missing', async () => {
  const { service, issues } = setup();
  await service.scanProject('DL');
  issues['DL-1'].sources[1].text = 'Reopened: maybe passwords are fine after all.';
  let res = await service.search('portal logins SSO');
  assert.equal(res[0].status, 'stale');
  issues['DL-1'].sources.pop();
  res = await service.search('portal logins SSO');
  assert.equal(res[0].status, 'missing');
});

test('recordDecision accepts verbatim quotes and rejects paraphrases', async () => {
  const { service } = setup();
  const ok = await service.recordDecision('DL-2', 'production deploys happen only Tuesday to Thursday');
  assert.equal(ok.ok, true);
  assert.equal(ok.decision.sourceId, '201');
  const bad = await service.recordDecision('DL-2', 'we only deploy midweek');
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /word-for-word/);
  const missing = await service.recordDecision('NOPE-1', 'whatever whatever whatever');
  assert.equal(missing.ok, false);
});

test('warnOnNewIssue comments once on a real conflict and stays quiet otherwise', async () => {
  const comments = [];
  const warned = new Set();
  const { issues } = setup();
  issues['DL-10'] = {
    key: 'DL-10',
    summary: 'Fix typo on pricing page',
    description: 'The word anual should be annual.',
    status: 'To Do',
    sources: [],
  };
  const db = new Map();
  const live = createService({
    loadIssueWithSources: async (k) => structuredClone(issues[k] ?? null),
    recentIssueKeys: async () => Object.keys(issues),
    getBaseUrl: async () => 'https://example.atlassian.net',
    addComment: async (key, body) => comments.push({ key, body }),
    buildWarning: (ds) => ({ decisions: ds.map((d) => d.issueKey) }),
    store: {
      decisionId: (k, t, s, q) => `${k}:${s}:${q.length}`,
      saveDecision: async (d) => (db.has(d.id) ? false : (db.set(d.id, d), true)),
      listDecisions: async () => [...db.values()],
      wasWarned: async (k) => warned.has(k),
      markWarned: async (k) => warned.add(k),
    },
  });
  await live.scanProject('DL');

  const hit = await live.warnOnNewIssue('DL-9');
  assert.equal(hit.warned, true);
  assert.deepEqual(comments, [{ key: 'DL-9', body: { decisions: ['DL-1'] } }]);

  assert.equal((await live.warnOnNewIssue('DL-9')).reason, 'already-warned');
  assert.equal((await live.warnOnNewIssue('DL-10')).reason, 'no-conflict');
  assert.equal(comments.length, 1);
});

test('listProject returns needing-attention decisions first', async () => {
  const { service, issues } = setup();
  await service.scanProject('DL');
  issues['DL-2'].sources[0].text = 'We changed our minds about deploy days.';
  const list = await service.listProject('DL');
  assert.deepEqual(list.map((d) => [d.issueKey, d.status]), [
    ['DL-2', 'stale'],
    ['DL-1', 'verified'],
  ]);
  assert.deepEqual(await service.listProject('OTHER'), []);
});

test('a later verified decision that replaces an issue marks its decisions superseded', async () => {
  const { service, issues } = setup();
  issues['DL-20'] = {
    key: 'DL-20',
    summary: 'Allow Friday hotfixes',
    description: '',
    status: 'Done',
    sources: [
      {
        type: 'comment',
        id: '2001',
        text: 'Decision: this replaces DL-2, critical fixes may also deploy on Friday before noon.',
        author: 'Meera',
        at: '2026-12-01',
      },
    ],
  };
  await service.scanProject('DL');

  const list = await service.listProject('DL');
  const old = list.find((d) => d.issueKey === 'DL-2');
  assert.equal(old.status, 'superseded');
  assert.equal(old.supersededBy.issueKey, 'DL-20');
  assert.match(old.supersededBy.quote, /Friday before noon/);
  assert.equal(list.at(-1).issueKey, 'DL-2', 'replaced decisions sort last');

  // If the replacing comment is edited away, the original decision applies again.
  issues['DL-20'].sources[0].text = 'Never mind.';
  const again = (await service.listProject('DL')).find((d) => d.issueKey === 'DL-2');
  assert.equal(again.status, 'verified');
});
