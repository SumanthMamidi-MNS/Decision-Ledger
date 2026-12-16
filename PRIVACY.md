# Privacy policy: Decision Ledger

Last updated: 16 December 2026

Decision Ledger is a Jira app built on Atlassian Forge. It runs entirely on Atlassian's
infrastructure. It has no servers of its own and sends no data outside Atlassian.

## What the app reads
- Jira issue summaries, descriptions and comments in projects where someone runs a scan,
  opens the Decision Ledger panel or page, or creates an issue.

## What the app stores
Decision Ledger keeps data in Forge storage, which Atlassian hosts for the app.
- **Decision records:** for each decision sentence it finds or records, it stores:
  - the quoted sentence
  - the issue key and summary
  - the source comment or description ID
  - the author's display name and the date
  - the Atlassian account ID of the person who recorded it
- **Warning markers:** the key of each issue that already received a warning comment, so it
  is warned only once.

## What the app writes to Jira
- One warning comment on a newly created issue that may contradict a recorded decision.

## Sharing
- No data is sold, shared with third parties, or sent to services outside Atlassian.
- The app makes no calls to external AI services. AI answers come from Atlassian Rovo
  within your site.

## Retention and deletion
- Records stay in Forge storage while the app is installed.
- Uninstalling the app removes its access, and Atlassian deletes the app's stored data under
  its Forge data retention policy.
- To remove specific records sooner, open an issue (see Contact).

## Contact
Questions or requests: https://github.com/SumanthMamidi-MNS/Decision-Ledger/issues
