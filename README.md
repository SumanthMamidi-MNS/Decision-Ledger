# Decision Ledger

**Stop re-arguing settled decisions.** Decision Ledger is an Atlassian Forge app for Jira
that remembers what your team already decided, proves it with an exact quote, and warns
you when new work quietly contradicts it.

Built for [Codegeist 2026](https://codegeist2026.devpost.com/), *Build with context. Ship with confidence.*

## The problem

Decisions get made in Jira comments ("After the security review, decision: all portal
logins go through SSO"). Three months later someone files *"Add email + password login for
the partner portal"*, and nobody remembers that it was ruled out or why. The team then
either repeats the debate or ships something that was already rejected.

AI search makes this worse in one specific way: it confidently paraphrases, and a
paraphrase of a decision is not the decision.

## What it does

| | |
|---|---|
| **Captures** | Scans a project's issue descriptions and comments for decision statements, or records one you paste. |
| **Verifies** | A decision is stored only if its quote appears **word-for-word** in the source. Paraphrases are rejected, whether a human or the AI agent wrote them. |
| **Re-checks** | Every time a decision is shown, the source is re-read. If the comment was edited it shows **Source changed**; if it was deleted it shows **Source deleted**. |
| **Warns** | A panel on every Jira issue lists past decisions related to it, with the quote, author, date and a link. |
| **Interrupts** | When a new issue is created that likely contradicts a verified decision, the app posts one warning comment straight away, before anyone starts work. |
| **Audits** | A project page lists every decision with status filters and search, and re-verifies all of them on load. |
| **Answers** | A Rovo agent answers "what did we decide about X?" and "does this issue conflict with past decisions?" using only verified quotes. |
| **Connects** | The same tools are exposed over MCP, so external AI agents can ask what your team decided. |

**Design principle: the AI may propose, but code verifies.** The language model never decides
what counts as a recorded decision. It can only cite quotes that deterministic code has
already checked against the live Jira content.

## How it works

```
Jira issues + comments ──scan / record──► extract decision sentences
                                                 │
                                  verbatim check against the source (code, not AI)
                                                 │
                                         Forge storage (KVS)
                                                 │
                    ┌────────────────────────────┼─────────────────────────┐
             Issue panel (UI Kit)        Rovo agent + actions           MCP tools
       related decisions + badges    "does DL-9 conflict with…?"   search / check-issue
                    └──── each read re-fetches the source: verified · stale · missing ────┘
```

- **Relevance:** IDF-weighted term overlap between the issue and each decision, with light
  stemming so "migrate" matches "migration". It is fast, free and explainable: the panel
  shows which terms matched.
- **Conflict judgement:** done by the Rovo agent, which reads the issue and the verified
  quotes side by side and explains agree/contradict/unrelated, quoting both.
- **Proactive warnings:** an `avi:jira:created:issue` trigger runs the same relevance check with a
  stricter bar (score ≥ 0.2 and ≥ 3 shared terms, tuned on the demo scenario) and comments at
  most once per issue. The app ignores its own comments when it extracts decisions.
- **Runs entirely on Atlassian:** no external servers and no paid LLM calls from app code.
  Forge flagged the deployment as eligible for *Runs on Atlassian*.

## Tech

Forge (Node 24 runtime) · Jira REST v3 · Forge KVS · UI Kit (`@forge/react`) · Rovo
`rovo:agent` + `action` modules · `rovo:mcp` · Node test runner · ESLint

```
src/core/      pure logic: ADF→text, decision extraction, quote verification, relevance
src/service.js use-cases (scan, record, re-verify, related, search), dependency-injected
src/jira.js    Jira REST wrapper          src/store.js   KVS persistence
src/actions.js Rovo / MCP handlers        src/resolvers.js  panel + page backend
src/triggers.js new-issue warnings        src/frontend/  issue panel, project page
scripts/       demo data + seeding
```

## Run it

Prerequisites: Node 22 or 24, a free [Atlassian Cloud developer site](https://developer.atlassian.com/platform/forge/getting-started/)
with Rovo enabled (free developer sites cannot enable Rovo; `npx forge site provision` creates a 90-day demo site that has it), and an [Atlassian API token](https://id.atlassian.com/manage-profile/security/api-tokens).

```powershell
npm install
npx forge login
npx forge register          # first time only: writes your app id into manifest.yml
npx forge deploy -e production
npx forge install --product jira --site YOUR-SITE.atlassian.net -e production
```

After the first install, `start.bat` runs the tests, deploys and opens your site.

### Demo data

Create a Jira project with key `DL`, then:

```powershell
$env:JIRA_SITE="YOUR-SITE.atlassian.net"; $env:JIRA_EMAIL="you@example.com"; $env:JIRA_API_TOKEN="..."
node scripts/seed-demo.mjs DL
```

This creates 7 issues with past decisions and 4 new issues that contradict them (password
login vs. the SSO decision, a Friday deploy vs. the deploy-window decision, and so on).
Open one of the new issues and click **Scan project for decisions**.

## Tests

```powershell
npm test     # 17 unit + scenario tests, including the full demo scenario
npm run lint # ESLint + forge lint
```

## Limits and next steps

- Jira only for now. Confluence pages and Teamwork Graph are the next sources.
- Decisions are visible to anyone who can see the panel. Per-project permission filtering is planned.
- Relevance is lexical. Embedding-based matching would catch synonyms such as "auth" and "login".

## License

MIT
