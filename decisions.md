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
