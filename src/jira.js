// Thin wrapper over the Jira Cloud REST API v3 via Forge.

import { asApp, route } from '@forge/api';
import { adfToText } from './core/adf.js';

async function jira(path, options = {}) {
  const res = await asApp().requestJira(path, {
    ...options,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...options.headers },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Jira API ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

let baseUrlCache = null;

/** Site base URL, e.g. https://example.atlassian.net */
export async function getBaseUrl() {
  if (!baseUrlCache) {
    const info = await jira(route`/rest/api/3/serverInfo`);
    baseUrlCache = info?.baseUrl ?? '';
  }
  return baseUrlCache;
}

/**
 * Loads an issue and every text source a decision can be quoted from.
 * @returns {Promise<null | {
 *   key: string, summary: string, description: string, status: string,
 *   sources: Array<{type: 'description'|'comment', id: string, text: string, author: string, at: string}>
 * }>}
 */
export async function loadIssueWithSources(issueKey) {
  const issue = await jira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,reporter,created`,
  );
  if (!issue) return null;

  const description = adfToText(issue.fields.description);
  const sources = [];
  if (description.trim()) {
    sources.push({
      type: 'description',
      id: issue.key,
      text: description,
      author: issue.fields.reporter?.displayName ?? 'Unknown',
      at: issue.fields.created,
    });
  }

  let startAt = 0;
  for (;;) {
    const page = await jira(
      route`/rest/api/3/issue/${issue.key}/comment?startAt=${startAt}&maxResults=100&orderBy=created`,
    );
    const comments = page?.comments ?? [];
    for (const c of comments) {
      // Skip comments written by apps (including our own warnings, which quote decisions).
      if (c.author?.accountType === 'app') continue;
      sources.push({
        type: 'comment',
        id: String(c.id),
        text: adfToText(c.body),
        author: c.author?.displayName ?? 'Unknown',
        at: c.created,
      });
    }
    startAt += comments.length;
    if (!page || comments.length === 0 || startAt >= page.total) break;
  }

  return {
    key: issue.key,
    summary: issue.fields.summary ?? '',
    description,
    status: issue.fields.status?.name ?? '',
    sources,
  };
}

/** Returns keys of the most recently updated issues in a project. */
export async function recentIssueKeys(projectKey, max = 50) {
  const jql = `project = "${String(projectKey).replace(/"/g, '')}" ORDER BY updated DESC`;
  const result = await jira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    body: JSON.stringify({ jql, fields: ['summary'], maxResults: max }),
  });
  return (result?.issues ?? []).map((i) => i.key);
}

/** Adds a comment (ADF body) to an issue as the app. */
export async function addComment(issueKey, adfBody) {
  return jira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    body: JSON.stringify({ body: adfBody }),
  });
}
