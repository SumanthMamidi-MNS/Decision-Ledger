# Devpost form: copy-paste answers

Fields marked **YOU** need your own answer or a value I don't have yet.

---

## Page 1: General info

**Project name** (60 max)
```
Decision Ledger
```

**Elevator pitch** (200 max)
```
Stop re-arguing settled decisions. Decision Ledger finds the decisions buried in Jira comments, verifies every quote word-for-word, and warns new tickets that contradict them.
```

**Thumbnail:** use a 3:2 screenshot (e.g. 1500x1000) of the DL-12 warning comment or the project page.

---

## Page 2: Project details

**About the project** (Markdown)
```markdown
## Inspiration
Teams make decisions in Jira comments, then forget them. Months later a new ticket quietly reverses a settled decision. The team then either re-runs the whole debate or ships something that was already rejected for a good reason (security, legal, an outage). AI search adds a new risk: a confident paraphrase of a decision is not the decision.

## What it does
- **Captures** decisions from issue descriptions and comments, either by scanning a project or when someone pastes one.
- **Verifies** every decision: it is stored only if its quote appears word-for-word in the source. Paraphrases are rejected, whether they come from a person or the AI agent.
- **Re-checks** on every view: the badge reads *Verified*, *Source changed* (the comment was edited) or *Source deleted*.
- **Warns** in a panel on each Jira issue, listing the related past decisions with quote, author, date and link.
- **Interrupts**: when a new issue contradicts a verified decision, the app posts one warning comment with the exact quote, before anyone starts work.
- **Evolves**: a new decision that says "this replaces DL-3" marks the old one *Replaced* and links to the new rule, so warnings always cite what's current.
- **Audits** with a project page listing every decision, re-verified on load, searchable and filterable by status.
- **Answers** through a Rovo agent ("Does DL-9 conflict with any past decisions?") that may only cite verified quotes, and through MCP tools for external AI agents.

**Design principle: the AI may propose, but code verifies.** The language model never decides what counts as a decision. It can only cite quotes that deterministic code has checked against the live Jira content.

## How I built it
- Atlassian Forge (Node 24) with Jira REST v3. Decisions are stored in Forge KVS. The issue panel and project page use UI Kit, and a Jira trigger fires on issue creation.
- Four Rovo actions (search, check issue, record, scan) power a Rovo agent; `rovo:mcp` exposes search and check-issue to external agents.
- Deterministic core:
  - converts Atlassian Document Format (ADF) to text
  - extracts decision sentences
  - matches quotes word-for-word after normalising them
  - ranks relevance by rare shared words, with stemming and a small synonym table
- **Measured, not guessed.** On 40 hand-labelled tickets:
  - 88% of real conflicts get a warning, up from 75% before the synonym table.
  - The right decision ranks first 96% of the time.
  - No unrelated ticket is ever warned.

  A test fails the build if these numbers drop. 21 automated tests in total.
- Everything runs on Atlassian. There are no external servers and no paid LLM calls in the app code, and the app is eligible for Runs on Atlassian.

## Challenges
- UI Kit needs React 18. With React 19 the panel never rendered.
- An ESM/CommonJS interop issue broke the resolver after bundling.
- Free developer sites can't enable Rovo, so testing moved to a Forge demo site.
- Confluence as a source was held back. Jira apps calling Confluence currently hit scope errors, and that would break the MCP tools.
- The evaluation showed an honest limit: word overlap finds the right topic but can't tell agreement from contradiction. 4 of 6 tickets that *agree* with a decision still get a warning.

## What I learned
- In AI features, trust comes from what you can prove, so verify the AI's claims in code.
- A small labelled evaluation turns "it seems to work" into numbers, and showed where to improve next.

## What's next
- Confluence pages and Teamwork Graph as decision sources.
- A second-pass judge that separates agreement from contradiction.
- Per-project permission filtering.
- A Marketplace listing.
```

**Built with** (one tag per entry)
```
atlassian-forge
jira
rovo
rovo-agents
mcp
forge-ui-kit
forge-kvs
react
javascript
node.js
jira-rest-api
```

**"Try it out" links**
- https://github.com/SumanthMamidi-MNS/Decision-Ledger
- YOU: the installation link (same as page 3).

**Image gallery** (3:2 screenshots)
1. DL-12 with the yellow warning comment
2. DL-8 panel with the Verified SSO card
3. The project page with status filters
4. The Rovo agent answering the DL-9 question
5. A "Not recorded" rejection of a paraphrase
6. The `npm run eval` output in the terminal

**Demo video URL:** YOU, a public YouTube link (not unlisted).

---

## Page 3: Additional info

| Field | Answer |
|---|---|
| Submitter Type | **YOU**: Individual (if solo) |
| Country of Residence | **YOU**: your country |
| Canada province | `N/A` |
| Organization Name | `N/A` |
| Start date | `12/15/2026` |
| New or existed before 27 Oct 2026? | New project |
| Installation link | **YOU**: from the developer console, Distribution, "Share" (I'll guide you) |
| App ID | `9ac1a06a-2113-4ff8-a6f7-6bbc3c9ea3ec` |
| Category | Apps for Business Teams |
| Bonus prize | Best use of Rovo agents (if the list allows only one) |
| Marketplace URL | leave empty |
| Hackathon helped skills | **YOU** |
| Likely to use Forge again | **YOU** |
| The three eligibility checkboxes | **YOU**: only tick them if true for you |

**Testing instructions for judges**
```
Needs a Jira Cloud site with Rovo enabled (for the agent; everything else works without Rovo).

1. Install the app from the installation link onto your Jira site.
2. Create a Jira space (any template) with key DL.
3. Create these two issues so there are decisions to find:
   - Issue A, summary "Release cadence", with a comment:
     Agreed: production deploys happen only Tuesday to Thursday, never on Fridays or weekends.
   - Issue B, summary "Customer portal authentication", with a comment:
     After the security review, decision: all customer portal logins go through SSO with our identity provider, and we will not store passwords.
4. Open Issue A, find "Decision Ledger" in the apps area under the issue title, and click "Scan project for decisions". It reports 2 decisions found.
5. Automatic warning: create a new issue with summary "Deploy the payments fix to production this Friday evening" and description "Finance wants it live before the weekend, so we plan a Friday 8pm production deploy." Wait about 10 seconds and refresh. A warning comment quoting Issue A appears.
6. Verification: in the Decision Ledger panel of the new issue, click "Record a decision" and type a paraphrase such as "we only deploy midweek". It is rejected because it is not word-for-word in the issue.
7. Stale detection: edit the comment on Issue A (change "Tuesday" to "Monday"), then reopen the new issue. The decision now shows "Source changed".
8. Project page: in the DL space navigation, open the "Decision Ledger" tab to see every decision with its status.
9. Rovo: open Rovo chat, pick the "Decision Ledger" agent and ask: "Does <your new issue key> conflict with any past decisions?"
```

**How the project meets the main technology requirement**
```
Decision Ledger is built entirely on Atlassian Forge (Node 24 runtime, Runs on Atlassian eligible). It uses no external servers.
- Jira: a jira:issuePanel shows related past decisions on every issue; a jira:projectPage lists all decisions in a project; a trigger on avi:jira:created:issue posts a warning comment on new issues that contradict a verified decision. Jira REST v3 is used to read descriptions and comments and to post comments.
- Rovo: a rovo:agent with four Forge actions (search decisions, check an issue against decisions, record a decision, scan a project). Its prompt only allows citing quotes that the app's code has verified.
- Rovo MCP: a rovo:mcp module exposes the search and check-issue tools to external AI agents.
- Forge platform: Forge KVS stores decisions, and UI Kit renders the panel and page.
```

**Why this category**
```
Decisions that get silently reversed are a business problem, not just an engineering one. The demo decisions come from security (no stored passwords), legal (GDPR: no third-party trackers), operations (no Friday deploys after an outage) and product (API support policy). Any team that runs its work in Jira (product, ops, legal, finance, IT) re-litigates settled questions. Decision Ledger gives every team a verified memory of what was decided and why.
```

**Experience building with Forge**
```
What worked well: the manifest-driven model made it fast to put one backend behind an issue panel, a project page, a trigger, Rovo actions and MCP tools. UI Kit gave a native look for free, and forge tunnel, forge logs and KVS made iteration easy.
What I struggled with: @forge/react 12 silently hangs with React 19 (no error, just a spinner), and "type": "module" in package.json broke CommonJS interop after bundling. Rovo isn't available on free developer sites, which I only found out after building; a Forge demo site solved it. Newer CLI versions also need a newer Node minor version than I had.
What I'd improve: clear errors for React version mismatches, Rovo on developer sites, and a documented, working path for Jira + Confluence apps that also use rovo:mcp.
```

**AI tools used**
```
Claude Code (Anthropic) as a coding assistant for planning, implementation, tests and documentation. The app itself makes no paid LLM calls; its in-product AI is Atlassian Rovo.
```
