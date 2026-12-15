// Product event triggers.

import { service } from './app.js';

/** avi:jira:created:issue -> warn if the new issue conflicts with a past decision. */
export async function onIssueCreated(event) {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  try {
    const result = await service.warnOnNewIssue(issueKey);
    console.log(`decision-ledger: ${issueKey} -> ${JSON.stringify(result)}`);
  } catch (e) {
    console.error(`decision-ledger: warning failed for ${issueKey}: ${e.message}`);
  }
}
