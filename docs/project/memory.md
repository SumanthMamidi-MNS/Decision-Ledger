# Build log

## 2026-12-15
- Replaced the stale MoSPI/PAIMANA text in PRD.md with the official Codegeist 2026 brief; chose Decision Ledger (Jira Forge app, verified-quote decisions) over upgrading OMNIFIX.
- Built v1: Forge manifest (issue panel, Rovo agent + 4 actions, MCP), core logic with 14 tests, Jira/KVS services, UI Kit panel, demo seed script, README, start.bat.
- Deployed and installed on sumanthmamidi.atlassian.net; fixed two live bugs (React 19 vs UI Kit, ESM/CJS resolver interop). Panel scan, verified badge and fake-quote rejection confirmed live.
- Moved testing to a Forge demo site with Rovo; Rovo agent confirmed answering conflicts with verified quotes. Drafted video script and Devpost write-up.
- Upgrade: new-issue warning comments (trigger) and a project-level decision page; production install on the demo site. Both confirmed live: DL-12 warned with the DL-3 quote; project page lists 6 verified decisions.

## 2026-12-16
- Upgrade 2: "replaces DL-n" decisions mark older ones Replaced; synonym table in matching; labelled 40-issue evaluation (`npm run eval`, recall 75%->88%, precision 84%, 0 unrelated warnings) with a guard test; project page heading de-duplicated. Confluence deferred (scope/MCP bugs). 21 tests pass; deployed to development only.
- Upgrade 2 confirmed on development and deployed to production on the demo site (v2.1.0).

## 2026-12-17
- Submission assets: recording cheat sheet, YouTube thumbnail and upload answers, 6 gallery screenshots taken on the demo site. README polished (badges, Codegeist note, compact 2-column screenshot grid); CLAUDE.md no longer tracked.
- Reorganised docs into docs/project and docs/submission with an index; added a Fraunces-font banner to the README.
