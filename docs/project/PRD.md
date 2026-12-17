# PRD — Codegeist 2026 entry (project not yet chosen)

> Source: official Codegeist 2026 overview and rules on Devpost
> (https://codegeist2026.devpost.com), read on 2026-12-15. The project idea itself
> is still open; this file records the hackathon's requirements, which every idea
> must satisfy.

## Hackathon

- **Name:** Codegeist 2026 — "Build with context. Ship with confidence."
- **Host:** Atlassian (administered by Devpost). Online. ~10,600 registered participants.
- **Submission deadline:** Tuesday 22 December 2026, 12:00 PM Pacific
  = **Wednesday 23 December 2026, 1:30 AM IST**. No changes after the deadline.
- **Judging:** 5 Jan – 3 Feb 2027. **Winners:** around 15 Feb 2027.

## Problem statement (the challenge)

AI can reason, but knowing what to do takes *context*. Atlassian's Teamwork Graph
links goals, work, people, decisions and outcomes across an organization — who is
doing what, what has already been decided, and what needs to happen next.

Build an app on **Atlassian Forge** that uses that context to help teams ship with
confidence — for example by surfacing the right knowledge at the right moment,
connecting work across silos, or turning organizational data into a decision that
moves work forward.

## Hard requirements (eligibility)

1. Built on **Atlassian Forge**, with a Forge manifest and at least one Forge module.
2. Integrates with at least one of: **Jira, Confluence, Jira Service Management,
   Bitbucket, Teamwork Graph, Rovo**.
3. **New or rebuilt:** either newly created and unpublished before 27 Oct 2026, or an
   older project that was updated/rebuilt on Forge after that date.
4. Original work, owned by the entrant; open-source use allowed under its licence;
   third-party APIs/data only if authorised.
5. Not funded, contracted or licensed by Atlassian or Devpost.

## Categories (enter one)

- **Apps for Software Teams** — smarter code review, deployment awareness, issue
  triage that understands what matters.
- **Apps for Business Teams** — marketing, sales, HR, finance, support, legal: the
  right information in front of people so they act faster.
- **Apps for Specialized Industries** — healthcare, finance, manufacturing,
  automotive and other expert fields.

## Prizes

| Prize | Amount | Winners |
| --- | --- | --- |
| 1st place (per category) | $15,000 + 2 Team 2027 tickets + blog feature | 3 |
| 2nd place (per category) | $8,000 | 3 |
| 3rd place (per category) | $5,000 | 3 |
| Best Agents — Rovo / Assignable agents (`rovo:agent`, `rovo:agentConnector`, or reusable `rovo:skill` / `rovo:action`) | $1,500 | 6 |
| Best app with Atlassian MCP (Forge app exposing tools via the `rovo:mcp` module, optionally with open-source skill.md files) | $1,500 | 6 |
| Best Teamwork Graph integration (writes data into and/or reads from the TWG API) | $1,500 | 6 |
| Best Marketplace published app (listed, or submitted for listing) | $1,500 | 6 |
| Participation swag | Swag pack | first 300 eligible |

Bonus prizes can stack on top of a category prize.

## Judging criteria (20% each)

1. **Technological implementation** — a real, working, non-trivial app when tested;
   not a thin wrapper or one hard-coded demo path.
2. **Design** — a complete, coherent product experience, not a proof of concept.
3. **Potential impact** — a specific, credible real problem for a real audience, and
   the demo shows the app solving it.
4. **Innovation / idea** — creative, novel, different from existing tools.
5. **Presentation** — the video shows it working end to end and explains the
   problem, who it is for and why it matters.

Stage one is pass/fail: does the project fit the theme and genuinely use the
required Atlassian APIs.

## What to submit (Devpost form)

- **Installation link** for judges, with all setup instructions (Forge "Start
  sharing your app").
- **Demo video** under 5 minutes, public on YouTube, covering any bonus-prize
  specifics. No unlicensed music or third-party trademarks.
- **Category** and bonus prizes entered, with any material they need (e.g.
  Marketplace listing or review-ticket link).
- **Explanation** of how the project meets the main technology requirement.

## Constraints and notes

- Forge LLMs are optional, off by default, billed per use, and **no credits are
  provided**. Rovo is the suggested route for AI features.
- Forge functions run on Node.js; anything outside Forge (e.g. a Python service)
  needs Forge Remote and an external host.
- Deliverable must be judge-installable and stable for the whole judging period.
