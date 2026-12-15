// Decision persistence in Forge KVS.

import { kvs, WhereConditions } from '@forge/kvs';
import { createHash } from 'node:crypto';
import { normalize } from './core/text.js';

const PREFIX = 'decision:';

/** Stable id so the same quote from the same source is stored once. */
export function decisionId(issueKey, sourceType, sourceId, quote) {
  const h = createHash('sha256')
    .update(`${issueKey}|${sourceType}|${sourceId}|${normalize(quote)}`)
    .digest('hex')
    .slice(0, 24);
  return `${PREFIX}${h}`;
}

export async function getDecision(id) {
  return kvs.get(id);
}

/** Saves a decision; returns false if it already existed. */
export async function saveDecision(decision) {
  const existing = await kvs.get(decision.id);
  if (existing) return false;
  await kvs.set(decision.id, decision);
  return true;
}

export async function listDecisions() {
  const all = [];
  let cursor;
  do {
    let q = kvs.query().where('key', WhereConditions.beginsWith(PREFIX)).limit(100);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany();
    for (const r of page.results) all.push(r.value);
    cursor = page.nextCursor;
  } while (cursor);
  return all;
}

const WARNED = 'warned:';

export async function wasWarned(issueKey) {
  return Boolean(await kvs.get(`${WARNED}${issueKey}`));
}

export async function markWarned(issueKey) {
  await kvs.set(`${WARNED}${issueKey}`, new Date().toISOString());
}
