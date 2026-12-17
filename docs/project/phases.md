# Phases — Decision Ledger

Hard limit: done in 2 days (15–16 Dec 2026). Hackathon deadline 23 Dec, 1:30 AM IST.

## Phase 1 — Core build (day 1)

- [x] Hackathon brief in PRD, idea chosen, git on `feature/decision-ledger`
- [x] Manifest: issue panel, Rovo agent, actions, MCP, scopes
- [x] Core logic + unit tests: ADF to text, extraction, verification, relevance
- [x] Jira + KVS layers, scan / record / verify / related services
- [x] Issue panel UI (verified live on sumanthmamidi.atlassian.net)
- Success: lint and tests pass (done: 14 tests, ESLint clean); `forge lint` pending login

## Phase 2 — Live on Jira (needs user's Atlassian login)

- [x] `forge login`, `forge register`, `forge deploy`, `forge install` on dev site
- [x] Seed demo project DL (11 issues); live scan found 6 decisions; fake quote rejected in panel
- [x] Demo site one-atlas-locs.atlassian.net (Rovo, expires 2027-03-15): seeded, scan works, Rovo agent answered DL-9 vs DL-2 conflict with exact quotes
- [ ] Test stale badge live (edit DL-3 comment); test MCP endpoint from an external client
- [ ] Add app.rovo metadata required for rovo:mcp apps from 5 Jan 2027 (confirm schema with forge lint)
- Success: panel shows verified decisions; agent answers with quotes; a fake
  quote is rejected

## Phase 3 — Ship (day 2)

- [x] README with problem, architecture, install steps (screenshots pending)
- [x] Video script (docs/submission/demo-script.md) and Devpost text draft (docs/submission/devpost-submission.md)
- [x] Production env deployed and installed on the demo site (dev removed there)
- [x] Upgrade: new-issue warning comments + project Decision Ledger page (17 tests; both confirmed live on production: DL-12 got the DL-3 warning, project page lists 6 verified)
- [x] Upgrade 2: decisions that replace older ones ("Replaced" status), synonym-aware matching, 40-case labelled evaluation (recall 75% -> 88%, 0 unrelated warnings), duplicate page heading removed; 21 tests; deployed to development (sumanthmamidi)
- [x] Upgrade 2 confirmed by user on development; deployed to production (demo site, v2.1.0, auto-updated)
- [ ] Share link for judges (developer console: enable distribution); push repo to GitHub (on request)
- [ ] Record video, upload to YouTube, submit on Devpost; README screenshots
- Success: submission complete before the deadline

## Later (not in scope)

- Confluence pages as a decision source (blocked by Jira+Confluence scope/MCP issues, see decisions.md); Teamwork Graph; Marketplace listing; second-pass judge for agree vs. contradict
