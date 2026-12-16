# Demo video script — Decision Ledger (target 3:30, hard limit < 5:00)

Record on https://one-atlas-locs.atlassian.net (production install) with the DL demo space.
Before recording: run a fresh scan once, close other tabs and notifications,
zoom the browser to 110–125% so text is readable, use no background music.

| Time | Screen | Say (roughly) |
|---|---|---|
| 0:00–0:25 | DL board with the 11 issues | "Teams make decisions in Jira comments every day. Three months later, someone files a ticket that quietly reverses one, and nobody remembers it was settled, or why. Decision Ledger fixes that, and it never makes a quote up." |
| 0:25–0:50 | Open DL-1, scroll to the SSO comment | "Here's a real decision: after a security review, all portal logins go through SSO and we don't store passwords." |
| 0:50–1:30 | Open DL-8 (password login). Show the yellow warning and the Verified card | "Now a new ticket asks for email and password login. Decision Ledger flags it straight away: one past decision applies. Exact quote, who said it, when, a link, and the words that matched. Verified means the code re-read the source just now and the sentence is still there, word for word." |
| 1:30–1:50 | Click "Record a decision", type a paraphrase, click Verify | "Can someone, or an AI, put words in the team's mouth? No. I'll paraphrase a decision... rejected. Only exact sentences from the issue are accepted. The AI can propose, but code verifies." |
| 1:50–2:05 | Create a new issue live. Summary: "Deploy the payments fix to production this Friday evening". Description: "Finance wants it live before the weekend, so we plan a Friday 8pm production deploy." Refresh after ~5-10 s (tested score 0.27, bar 0.2) | "And you don't even have to look. The moment this ticket is created, Decision Ledger comments on it with the deploy-window decision, before anyone starts work." |
| 2:05–2:40 | Edit the DL-3 comment (change "Tuesday to Thursday" to "Monday to Friday"), open DL-10 | "Decisions change. If someone edits the source, the badge switches to 'Source changed', so nobody acts on a decision that's been quietly rewritten." (Undo the edit after recording.) |
| (optional, +20 s) | Create issue "Allow Friday hotfixes" with description "Decision: this replaces DL-3, critical fixes may also deploy on Friday before noon." Click Scan, open the project page | "And decisions evolve. A new decision that says it replaces DL-3 marks the old one as Replaced, with a link to the new rule, so warnings always cite what's current." (Do this after the Friday-issue moment; delete that issue afterwards to restore the demo.) |
| 2:40–3:05 | Rovo chat → Decision Ledger agent → "Does DL-9 conflict with any past decisions?" | "The same verified context powers a Rovo agent. Ask whether DL-9 conflicts with anything, and it quotes the PostgreSQL decision and the new request side by side and explains the contradiction." |
| 3:05–3:20 | Project sidebar → Decision Ledger page | "And a ledger for the whole project: every decision, re-verified on load, with anything that changed listed first." |
| 3:20–3:40 | Terminal: `npm run eval`, then manifest (rovo:mcp) | "I measured it: on 40 labelled tickets, 88% of real conflicts get a warning and no unrelated ticket ever does. The same tools are exposed over MCP, so any external agent can ask what your team decided. Everything runs on Atlassian Forge: no external servers, no data leaving the site." |
| 3:40–3:55 | Back to DL-8 panel | "Decision Ledger: build with context, ship with confidence." |

Upload: YouTube, public, title "Decision Ledger — Codegeist 2026".
