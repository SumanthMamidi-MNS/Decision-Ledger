# Architecture — Decision Ledger

A Jira Forge app that records team decisions with **verbatim, code-verified quotes**
and surfaces them on related issues, so teams stop re-opening settled questions.
Principle: *AI may propose, code verifies.*

## Tech stack

- Language: JavaScript (ES modules), Node runtime `nodejs24.x` on Forge
- Platform: Atlassian Forge (Jira); Forge CLI installed locally as a dev dependency
- Storage: Forge KVS (`@forge/kvs`), keys prefixed `decision:`
- UI: Forge UI Kit (`@forge/react`) in a `jira:issuePanel`
- AI: Rovo agent (`rovo:agent`) calling Forge `action` modules; same actions exposed
  over MCP (`rovo:mcp`). No paid LLM calls from app code.
- Tests: Node's built-in `node:test`; lint: ESLint + `forge lint`

## Folder structure

```
manifest.yml            Forge modules, scopes, runtime
src/
  index.js              exports: resolver handler + Rovo action handlers
  core/                 pure logic, no Forge imports (unit-tested)
    adf.js              Atlassian Document Format -> plain text
    text.js             normalisation, tokenising, relevance scoring
    extract.js          finds decision sentences in text
    verify.js           checks a quote exists verbatim in its source
  jira.js               Jira REST calls (issue, comments, JQL search)
  store.js              KVS read/write for decisions
  service.js            use-cases: scan, record, verify, related, search
  resolvers.js          UI resolver functions
  actions.js            Rovo action handlers
  triggers.js           avi:jira:created:issue -> warning comment
  frontend/project.jsx  project-level Decision Ledger page
  frontend/components.jsx shared decision card
  frontend/index.jsx    issue panel UI
test/                   node:test unit, scenario and evaluation-guard tests
scripts/
  demo-data.mjs         demo scenario (seeded issues)
  seed-demo.mjs         creates the demo issues via Jira REST (user's own token)
  eval-set.mjs          40 labelled new issues (conflict / agrees / unrelated)
  eval-lib.mjs, eval.mjs  runs the set through the real service: npm run eval
docs/
  project/              PRD, architecture, decisions, phases, build log
  submission/           demo script, Devpost and YouTube copy, thumbnail
  screenshots/          gallery images used by the README
  assets/               README banner (rendered from banner.html)
  evaluation.md         evaluation method and results
PRIVACY.md              stays at the root: its URL is registered with Atlassian
```

## Data flow

1. **Capture**: "Scan project" (panel button) runs a JQL search, reads descriptions
   and comments, and `extract.js` picks sentences with decision markers ("Decision:",
   "we decided", "agreed"). The Rovo agent can also *record* a decision, but
   `verify.js` rejects any quote that is not verbatim in the cited issue/comment.
2. **Store**: each decision = `{id, issueKey, sourceType, sourceId, quote, author,
   decidedAt, recordedAt, status}` in KVS.
3. **Verify**: on every read, the source text is re-fetched and the quote checked:
   `verified`, `stale` (source edited, quote gone) or `missing` (source deleted).
   A decision whose sentence says "replaces/supersedes DL-n" is stored with
   `supersedes: "DL-n"`; while that replacing decision is itself verified, the older
   decisions on DL-n read as `superseded` with a `supersededBy` link. This is computed
   on read, never stored, so editing away the replacement restores the old decision.
4. **Surface**: the issue panel ranks stored decisions by token relevance (stemmed tokens
   mapped through a small synonym table, e.g. Saturday/Sunday -> weekend) to the
   current issue and shows the top matches with status badges and source links.
   The Rovo agent answers "what did we decide about X" using only verified quotes.
5. **Interrupt**: on issue creation a trigger scores the new issue against stored decisions
   (stricter bar: score >= 0.2, >= 3 shared terms) and posts one ADF warning comment,
   tracked by a `warned:<issueKey>` KVS flag. App-authored comments are never treated as
   decision sources.
6. **Audit**: a `jira:projectPage` lists all project decisions, re-verified on load,
   needing-attention first, with search and status filters.

## Deployment / how it runs

Runs on Atlassian infrastructure (Forge); nothing is hosted outside Atlassian.
- development env -> sumanthmamidi.atlassian.net (no Rovo; used for quick checks)
- production env  -> one-atlas-locs.atlassian.net (Forge demo site with Rovo, expires
  2027-03-15; used for the video and judging). Judges install via a Forge share link.
Scopes: read:jira-work, write:jira-work (warning comments), storage:app.
