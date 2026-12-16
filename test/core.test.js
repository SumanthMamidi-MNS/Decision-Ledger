import { test } from 'node:test';
import assert from 'node:assert/strict';

import { adfToText } from '../src/core/adf.js';
import { normalize, tokenize, relevance, documentFrequency } from '../src/core/text.js';
import { extractDecisions, segments, parseSupersedes } from '../src/core/extract.js';
import { checkQuote, verifyStatus, STATUS } from '../src/core/verify.js';

const adf = {
  type: 'doc',
  version: 1,
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'Hello ' }, { type: 'text', text: 'world.' }] },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Decision: we use Postgres.' },
        { type: 'hardBreak' },
        { type: 'mention', attrs: { text: '@Asha' } },
      ],
    },
  ],
};

test('adfToText flattens paragraphs, breaks and mentions', () => {
  assert.equal(adfToText(adf), 'Hello world.\nDecision: we use Postgres.\n@Asha\n');
  assert.equal(adfToText(null), '');
  assert.equal(adfToText('plain'), 'plain');
});

test('normalize unifies quotes, dashes and whitespace', () => {
  assert.equal(normalize('  We’ll  ship — “now” '), 'we\'ll ship - "now"');
});

test('tokenize drops stopwords and stems', () => {
  const t = tokenize('We decided on migrating the database to Postgres');
  assert.ok(t.includes('migr'));
  assert.ok(t.includes('databas'));
  assert.ok(!t.includes('the'));
  assert.ok(!t.includes('decided'));
  assert.deepEqual(tokenize('migration'), tokenize('migrate'));
});

test('relevance prefers decisions sharing rare terms', () => {
  const decisions = [
    tokenize('Decision: all login flows use SSO via Okta, no passwords.'),
    tokenize('Decision: we deploy on Fridays only after QA sign-off.'),
  ];
  const df = documentFrequency(decisions);
  const query = tokenize('Add password login form for partners');
  const a = relevance(query, decisions[0], df, decisions.length);
  const b = relevance(query, decisions[1], df, decisions.length);
  assert.ok(a.score > b.score);
  assert.ok(a.matched.includes('login'));
  assert.equal(relevance([], decisions[0]).score, 0);
});

test('segments splits sentences but keeps exact text', () => {
  const s = segments('First thing here. Decision: ship it. third lower case.\nNext line!');
  assert.deepEqual(s, ['First thing here.', 'Decision: ship it. third lower case.', 'Next line!']);
});

test('extractDecisions finds marked decisions as exact substrings', () => {
  const text =
    'Long discussion about auth. Decision: all customer logins go through SSO. ' +
    'Some noise.\nAfter review we decided to drop support for IE11 in the admin app.\n' +
    'We should maybe think about caching later.\nDecision: all customer logins go through SSO.';
  const found = extractDecisions(text);
  assert.deepEqual(found, [
    'Decision: all customer logins go through SSO.',
    'After review we decided to drop support for IE11 in the admin app.',
  ]);
  for (const q of found) assert.ok(text.includes(q));
});

test('extractDecisions ignores non-decisions and very short lines', () => {
  assert.deepEqual(extractDecisions('Decided: ok.\nI think we might use Redis.'), []);
});

test('checkQuote accepts verbatim quotes and rejects paraphrases', () => {
  const source = 'Comment: After the outage, we agreed that deploys happen only Tue–Thu.';
  assert.deepEqual(checkQuote('we agreed that deploys happen only Tue-Thu.', source), { ok: true });
  assert.deepEqual(checkQuote('"We agreed that deploys happen only Tue-Thu."', source), { ok: true });
  const bad = checkQuote('we agreed deploys are only allowed midweek', source);
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /word-for-word/);
  assert.equal(checkQuote('deploys', source).ok, false);
});

test('verifyStatus reports verified, stale and missing', () => {
  const quote = 'Decision: all customer logins go through SSO.';
  assert.equal(verifyStatus(quote, `x ${quote} y`), STATUS.VERIFIED);
  assert.equal(verifyStatus(quote, 'Decision: logins may use passwords.'), STATUS.STALE);
  assert.equal(verifyStatus(quote, null), STATUS.MISSING);
});

test('buildWarningAdf produces a warning panel with one bullet per decision', async () => {
  const { buildWarningAdf } = await import('../src/core/adf.js');
  const doc = buildWarningAdf([
    { issueKey: 'DL-1', issueSummary: 'Auth', quote: 'Decision: SSO only.', author: 'Ravi', url: 'https://x/browse/DL-1' },
  ]);
  const panel = doc.content[0];
  assert.equal(panel.type, 'panel');
  assert.equal(panel.attrs.panelType, 'warning');
  const list = panel.content.find((n) => n.type === 'bulletList');
  assert.equal(list.content.length, 1);
  const text = adfToText(doc);
  assert.match(text, /may conflict with 1 past decision\./);
  assert.match(text, /"Decision: SSO only\."/);
});

test('tokenize maps synonyms to one term', () => {
  assert.deepEqual(tokenize('Saturday release to prod'), tokenize('weekend deploy to production'));
  assert.deepEqual(tokenize('store credentials'), tokenize('store passwords'));
});

test('parseSupersedes finds the replaced issue key and marks the sentence as a decision', () => {
  assert.equal(parseSupersedes('Decision: this replaces DL-3, Friday deploys before noon are allowed.'), 'DL-3');
  assert.equal(parseSupersedes('This supersedes the decision in ops-12.'), 'OPS-12');
  assert.equal(parseSupersedes('We replaced the old logo.'), null);
  assert.deepEqual(extractDecisions('This supersedes the previous decision in DL-3: deploys may run on Fridays.'), [
    'This supersedes the previous decision in DL-3: deploys may run on Fridays.',
  ]);
});
