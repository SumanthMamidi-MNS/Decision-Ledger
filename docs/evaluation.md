# Warning quality evaluation

Run it yourself: `npm run eval` (summary) or `npm run eval -- --verbose` (every case).
The set lives in `scripts/eval-set.mjs`; the run uses the real `src/service.js` logic with
in-memory fakes for Jira and storage. `test/eval.test.js` fails if quality drops below the
recorded baseline.

## Set-up

- **Decisions:** the 6 decisions in the demo project (SSO, PostgreSQL, deploy days,
  in-house analytics, React Native, API versioning).
- **40 new issues**, each labelled by hand:
  - 24 **conflicts**: 4 per decision, phrased in different words (e.g. "Saturday",
    "credentials", "NoSQL").
  - 6 **agrees**: same topic as a decision but consistent with it.
  - 10 **unrelated**.
- **A warning is correct** only if it fires on a conflict *and* cites the decision it
  contradicts.

**Caveat:** I (the developer) wrote the set, so it is not a sample of real teams' tickets.
Use it to compare versions of the matcher, not as a field accuracy number.

## Results

| Metric | Keywords only | + synonym table (current) |
|---|---|---|
| Warning precision | 82% (18/22) | 84% (21/25) |
| Warning recall | 75% (18/24) | 88% (21/24) |
| Panel ranks the right decision first | 96% (23/24) | 96% (23/24) |
| Unrelated issues warned | 0/10 | 0/10 |
| Agreeing issues warned | 4/6 | 4/6 |

The synonym table (`src/core/text.js`) maps:
- Saturday and Sunday to *weekend*
- credential to *password*
- IdP to *SSO*
- NoSQL and Mongo to *MongoDB*
- release and rollout to *deploy*
- pixel and tracking to *tracker*
- vendor and external to *third (party)*

## What it still misses

- **Conflicts with no shared words:**
  - "Choose MySQL for the new invoicing service" (the decision only names PostgreSQL)
  - "Use Flutter for the new mobile app"
  - "Add session recording to checkout"

  These need world knowledge: MySQL is a database, Flutter is a mobile framework, and session
  recording is tracking.
- **On-topic issues that agree with the decision** still get a warning, e.g. "Release
  notes for Tuesday's production deploy". Word overlap finds the topic but cannot tell
  agreement from contradiction. Today the Rovo agent makes that call when asked
  ("does this issue conflict?").
- **Next step:** a second-pass judge on the few issues that pass the keyword filter. It would
  only filter or rank warnings, never create quotes, so the "code verifies" rule is kept.
