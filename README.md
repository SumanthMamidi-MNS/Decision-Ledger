<div align="center">

<img src="docs/assets/banner.png" alt="Decision Ledger" width="100%">

### Your team already decided. Decision Ledger makes sure Jira remembers.

It finds the decisions buried in issue comments, keeps each one as an exact quote,
and flags new tickets that contradict them before anyone starts work.

[![Built for Codegeist 2026](https://img.shields.io/badge/built_for-Codegeist_2026-FFAB00?labelColor=172B4D)](https://codegeist2026.devpost.com/)
[![Atlassian Forge](https://img.shields.io/badge/Atlassian-Forge-0052CC?logo=atlassian&logoColor=white&labelColor=172B4D)](https://developer.atlassian.com/platform/forge/)
[![Jira Cloud app](https://img.shields.io/badge/Jira-Cloud_app-2684FF?logo=jira&logoColor=white&labelColor=172B4D)](#what-it-does)
[![Rovo agent](https://img.shields.io/badge/Rovo-agent-6554C0?labelColor=172B4D)](#how-it-works)
[![MCP tools](https://img.shields.io/badge/MCP-tools-00A3BF?logo=modelcontextprotocol&logoColor=white&labelColor=172B4D)](#how-it-works)
[![Tests: 21 passing](https://img.shields.io/badge/tests-21_passing-1F845A?labelColor=172B4D)](#tests-and-measured-quality)
[![License: MIT](https://img.shields.io/badge/license-MIT-AE4787?labelColor=172B4D)](LICENSE)

</div>

> [!NOTE]
> Built for the **[Atlassian Codegeist 2026](https://codegeist2026.devpost.com/)** hackathon,
> theme *Build with context. Ship with confidence.*

## The problem

Decisions get made in Jira comments: *"After the security review, decision: all portal
logins go through SSO."* Three months later someone files *"Add email + password login for
the partner portal"*, and nobody remembers that it was ruled out, or why. The team either
repeats the debate or ships something that was already rejected.

AI search makes this worse in one specific way: it confidently paraphrases, and a
paraphrase of a decision is not the decision.

## What it does

| | |
|---|---|
| **Captures** | Scans a project's issue descriptions and comments for decision statements, or records one you paste. |
| **Verifies** | A decision is stored only if its quote appears **word-for-word** in the source. Paraphrases are rejected, whether a person or the AI agent wrote them. |
| **Re-checks** | Every time a decision is shown, the source is re-read. An edited comment shows **Source changed**; a deleted one shows **Source deleted**. |
| **Evolves** | A new decision that says "this replaces DL-3" marks the old one **Replaced** and links to the new rule, so warnings cite only what is current. |
| **Warns** | A panel on every issue lists related past decisions with the quote, author, date and a link. |
| **Interrupts** | When a new issue likely contradicts a verified decision, the app posts one warning comment straight away, before anyone starts work. |
| **Audits** | A project page lists every decision with status filters and search, re-verified on load. |
| **Answers** | A Rovo agent answers "what did we decide about X?" and "does this issue conflict with past decisions?" using only verified quotes. |
| **Connects** | The same tools are exposed over MCP, so external AI agents can ask what your team decided. |

**Design principle: the AI may propose, but code verifies.** The language model never decides
what counts as a recorded decision. It can only cite quotes that deterministic code has
already checked against the live Jira content.

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/1-warning-comment.png" alt="Warning comment posted on a new issue" width="100%"><br>
      <sub>A new issue gets a warning comment quoting the rule it contradicts.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/2-issue-panel.png" alt="Issue panel with a verified decision" width="100%"><br>
      <sub>The issue panel shows the past decision, verified word-for-word.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/3-project-page.png" alt="Project page listing every decision" width="100%"><br>
      <sub>The project page lists every decision, re-verified on load.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/4-rovo-agent.png" alt="Rovo agent explaining a conflict" width="100%"><br>
      <sub>The Rovo agent explains why DL-9 conflicts with a past decision.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/5-paraphrase-rejected.png" alt="A paraphrased quote is rejected" width="100%"><br>
      <sub>Paraphrases are rejected: only exact quotes are recorded.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/6-evaluation.png" alt="Evaluation results" width="100%"><br>
      <sub>Measured on 40 labelled issues with <code>npm run eval</code>.</sub>
    </td>
  </tr>
</table>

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
  stemming ("migrate" matches "migration") and a small synonym table ("Saturday" matches
  "weekend"). It is fast, free and explainable: the panel shows which terms matched.
- **Conflict judgement:** the Rovo agent reads the issue and the verified quotes side by side
  and explains agree / contradict / unrelated, quoting both.
- **Proactive warnings:** an `avi:jira:created:issue` trigger runs the same relevance check with a
  stricter bar (score ≥ 0.2 and ≥ 3 shared terms) and comments at most once per issue. The app
  ignores its own comments when it extracts decisions.
- **Runs entirely on Atlassian:** no external servers and no paid LLM calls from app code.
  Forge marks the deployment as eligible for *Runs on Atlassian*.

## Tech

Forge (Node 24 runtime) · Jira REST v3 · Forge KVS · UI Kit (`@forge/react`) · Rovo
`rovo:agent` + `action` modules · `rovo:mcp` · Node test runner · ESLint

```
src/core/       pure logic: ADF→text, decision extraction, quote verification, relevance
src/service.js  use-cases (scan, record, re-verify, related, search), dependency-injected
src/jira.js     Jira REST wrapper           src/store.js      KVS persistence
src/actions.js  Rovo / MCP handlers         src/resolvers.js  panel + page backend
src/triggers.js new-issue warnings          src/frontend/     issue panel, project page
scripts/        demo data, seeding and the labelled evaluation set
```

## Run it

**Prerequisites:** Node 22 or 24, an
[Atlassian Cloud developer site](https://developer.atlassian.com/platform/forge/getting-started/)
with Rovo enabled (free developer sites cannot enable Rovo; `npx forge site provision` creates
a 90-day demo site that has it), and an
[Atlassian API token](https://id.atlassian.com/manage-profile/security/api-tokens).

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

## Tests and measured quality

```powershell
npm test       # 21 unit, scenario and evaluation tests
npm run eval   # warning quality on 40 labelled issues (add --verbose for every case)
npm run lint   # ESLint + forge lint
```

On a labelled set of 40 new issues (24 real conflicts, 6 on-topic but agreeing, 10 unrelated):

| Metric | Keywords only | + synonyms (current) |
|---|---|---|
| Warnings that cite the right decision (precision) | 82% | 84% |
| Conflicts that got a warning (recall) | 75% | 88% |
| Panel ranks the right decision first | 96% | 96% |
| Unrelated issues warned | 0 of 10 | 0 of 10 |
| On-topic but agreeing issues warned | 4 of 6 | 4 of 6 |

The set was written by the developer, so treat it as a regression guard, not a field
accuracy claim. Details and the remaining misses: [docs/evaluation.md](docs/evaluation.md).

## Limits and next steps

- **Jira only for now.** Confluence pages are the next source; [decisions.md](docs/project/decisions.md) explains why they were held back.
- **Visibility:** decisions are visible to anyone who can see the panel. Per-project permission filtering is planned.
- **Agreement vs. contradiction:** relevance is lexical, so it finds the right topic well but
  cannot tell agreement from contradiction (4 of 6 agreeing issues still get a warning). The Rovo
  agent makes that judgement when asked; an embedding or LLM-based second pass is the next step.

## Documentation

Planning, architecture, decisions and submission material are in [docs/](docs/).

## Privacy and support

See [PRIVACY.md](PRIVACY.md). Questions and bug reports go to
[GitHub issues](https://github.com/SumanthMamidi-MNS/Decision-Ledger/issues).

## License

[MIT](LICENSE)
