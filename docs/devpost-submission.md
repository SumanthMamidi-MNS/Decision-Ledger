# Devpost submission draft — Decision Ledger

**Category:** Apps for Business Teams
**Bonus prizes:** Best Agents (Rovo), Best app with Atlassian MCP
**Tagline:** Stop re-arguing settled decisions. Every decision is backed by a quote that code re-verifies.

## Inspiration
Teams decide things in Jira comments, then forget. Months later a ticket quietly reverses a
settled decision, and the team either re-runs the debate or ships something that was already
rejected. AI search makes this risky in its own way: a confident paraphrase of a decision is
not the decision.

## What it does
- **Captures** decisions from issue descriptions and comments, either by scanning a project
  or when someone records one.
- **Verifies** every decision: it is stored only if its quote appears word-for-word in the
  source. Paraphrases are rejected, whether they come from a person or the AI agent.
- **Re-checks** on every view: the badge reads Verified, Source changed (the comment was
  edited) or Source deleted.
- **Warns** in a panel on each Jira issue that lists the past decisions related to it, with
  quote, author, date, link and the matched terms.
- **Interrupts**: when a new issue is created that contradicts a verified decision, the app
  posts one warning comment, before anyone starts work.
- **Evolves**: a new decision that says "this replaces DL-3" marks the old one Replaced and
  links to the new rule, so warnings always cite what's current.
- **Audits** with a project page that lists every decision, filtered by status and searchable.
- **Answers** through a Rovo agent ("Does DL-9 conflict with any past decisions?") that cites
  only verified quotes, and through MCP tools for external agents.

## How we built it
- Forge on Node 24 with Jira REST v3. Decisions are stored in Forge KVS. The panel is built
  with UI Kit.
- Four Rovo actions: search, check-issue, record and scan. The agent prompt only allows
  citing decisions whose status is "verified". `rovo:mcp` exposes search and check-issue.
- Deterministic core logic: ADF to text, decision-sentence extraction, normalised verbatim
  matching, and IDF-weighted relevance with light stemming and a small synonym table. It has
  21 unit, scenario and evaluation tests.
- Measured, not guessed: on 40 hand-labelled tickets, 88% of real conflicts get a warning
  (up from 75% before the synonym table), the right decision ranks first 96% of the time,
  and no unrelated ticket is ever warned. A test fails the build if quality drops.
- Nothing is hosted outside Atlassian, and the app code makes no paid LLM calls. The deploy
  was flagged as eligible for Runs on Atlassian.

## Challenges
- UI Kit needs React 18. With React 19 the panel never rendered.
- An ESM/CommonJS interop issue broke the resolver after bundling.
- Free developer sites cannot enable Rovo, so testing moved to a Forge demo site.
- Word overlap finds the right topic but cannot tell agreement from contradiction: 4 of 6
  on-topic tickets that agree with a decision still get a warning. The evaluation made this
  visible, and it is the next thing to fix.

## What's next
Confluence pages and Teamwork Graph as decision sources (held back because Jira+Confluence
apps currently break MCP tool calls), a second-pass judge that separates agreement from
contradiction, per-project permission filtering, and a Marketplace listing.

## Testing instructions for judges
Requires a Jira Cloud site with Rovo enabled.
1. Install from the share link: `<INSTALL LINK>`
2. Create a Jira space with key `DL` and add issues whose comments contain decisions, or run
   `node scripts/seed-demo.mjs DL` from the repo (needs an API token).
3. Open any issue and expand **Decision Ledger** from the apps button under the title.
   Click **Scan project for decisions**.
4. In Rovo chat, choose the **Decision Ledger** agent and ask
   "Does DL-9 conflict with any past decisions?"

**Links:** repo https://github.com/SumanthMamidi-MNS/Decision-Ledger · video `<YOUTUBE URL>`
