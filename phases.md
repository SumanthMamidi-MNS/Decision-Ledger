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
- [ ] Test Rovo agent in chat; test stale badge by editing a source comment
- [ ] Add app.rovo metadata required for rovo:mcp apps from 5 Jan 2027 (confirm schema with forge lint)
- Success: panel shows verified decisions; agent answers with quotes; a fake
  quote is rejected

## Phase 3 — Ship (day 2)

- [x] README with problem, architecture, install steps (screenshots pending)
- [ ] Demo video (< 5 min, YouTube), Devpost submission, share link
- Success: submission complete before the deadline

## Later (not in scope)

- Confluence pages as a decision source; Teamwork Graph; Marketplace listing
