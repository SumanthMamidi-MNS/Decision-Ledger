#!/usr/bin/env node
// Seeds a Jira project with realistic issues whose comments contain past decisions,
// plus new issues that quietly contradict them. For demo/testing only.
//
// Usage (PowerShell):
//   $env:JIRA_SITE="your-site.atlassian.net"; $env:JIRA_EMAIL="you@example.com"
//   $env:JIRA_API_TOKEN="<token from id.atlassian.com/manage-profile/security/api-tokens>"
//   node scripts/seed-demo.mjs DL
//
// The project (key given as argument, default DL) must already exist.

import { SETTLED, NEW_WORK } from './demo-data.mjs';

const site = process.env.JIRA_SITE;
const email = process.env.JIRA_EMAIL;
const token = process.env.JIRA_API_TOKEN;
const projectKey = (process.argv[2] ?? 'DL').toUpperCase();

if (!site || !email || !token) {
  console.error('Set JIRA_SITE, JIRA_EMAIL and JIRA_API_TOKEN first (see the header of this file).');
  process.exit(1);
}

const base = `https://${site.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
const auth = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;

async function jira(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: auth, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${res.status} ${path}: ${(await res.text()).slice(0, 300)}`);
  return res.status === 204 ? null : res.json();
}

const doc = (text) => ({
  type: 'doc',
  version: 1,
  content: text.split('\n\n').map((p) => ({ type: 'paragraph', content: [{ type: 'text', text: p }] })),
});

async function createIssue({ summary, description }) {
  const res = await jira('/rest/api/3/issue', {
    fields: { project: { key: projectKey }, summary, description: doc(description), issuetype: { name: 'Task' } },
  });
  return res.key;
}

const main = async () => {
  console.log(`Seeding ${projectKey} on ${base} ...`);
  for (const item of SETTLED) {
    const key = await createIssue(item);
    for (const c of item.comments) await jira(`/rest/api/3/issue/${key}/comment`, { body: doc(c) });
    console.log(`  ${key}  (settled)  ${item.summary}`);
  }
  for (const item of NEW_WORK) {
    const key = await createIssue(item);
    console.log(`  ${key}  (new)      ${item.summary}`);
  }
  console.log('Done. Open a "new" issue, then click "Scan project for decisions" in the Decision Ledger panel.');
};

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
