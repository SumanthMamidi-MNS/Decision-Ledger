# Decisions

- 2026-12-15: Build "Decision Ledger" as a new Forge app instead of porting a Python repo, because Forge runs Node and the theme rewards org context, not code scanning.
- 2026-12-15: Jira-only for v1 (no Confluence), because Jira+Confluence apps hit a known rovo:mcp bug and multi-product installs add setup risk in a 2-day window.
- 2026-12-15: Verification is deterministic string matching (normalised whitespace/quotes), not an LLM judge, so "verified" is provable and free to run.
- 2026-12-15: Rovo agent for reasoning instead of Forge LLM calls, because Rovo is free on judge sites and Forge LLM usage is billed with no credits.
- 2026-12-15: Forge CLI installed as a project dev dependency (npx forge), to avoid a global install.
- 2026-12-15: Pinned Forge CLI 14.2.0, the newest that supports the installed Node 24.14 (CLI 15+ needs Node 24.22+).
- 2026-12-15: Deferred the app.rovo manifest block (needed for rovo:mcp from 5 Jan 2027): Forge CLI 14.2 rejects it; add it after upgrading Node to 24.22+ and the CLI to 16.x.
- 2026-12-15: React pinned to 18.x because @forge/react 12 bundles react-reconciler 0.29, which does not support React 19 (panel hung on load).
- 2026-12-15: Moved testing and demo to a Forge demo site (one-atlas-locs.atlassian.net, expires 2027-03-15) because free developer sites cannot enable Rovo.
- 2026-12-15: New-issue warnings use a stricter bar than the panel (score >= 0.2 and >= 3 shared terms), tuned on the demo scenario, so unprompted comments only appear for likely conflicts.
- 2026-12-15: App-authored comments are excluded as decision sources, so the app's warning comments (which quote decisions) are never re-ingested.
- 2026-12-15: Production environment on the Rovo demo site for video/judging; development environment stays on the first site.
- 2026-12-16: Confluence sources deferred again: other Codegeist 2026 builders report Jira-required apps get 401 "scope does not match" calling Confluence, and Confluence scopes break rovo:mcp tool calls, which would risk the working MCP bonus.
- 2026-12-16: A small hand-written synonym table instead of embeddings, because it is deterministic, free, and measurably lifted warning recall from 75% to 88% on the labelled set.
- 2026-12-16: Supersession is computed on read from verified "replaces DL-n" decisions, never stored as a flag, so it can't drift from the source text.
- 2026-12-16: Evaluation thresholds live in a test (recall >= 85%, precision >= 80%, zero unrelated warnings) so matching changes can't silently regress.
- 2026-12-17: Project docs moved under docs/ (project/, submission/); PRIVACY.md stays at the root because its URL is registered on the Forge distribution page.
