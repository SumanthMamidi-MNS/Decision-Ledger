// Labelled evaluation set for warnings, run against the demo decisions
// (DL-1 SSO, DL-2 PostgreSQL, DL-3 deploy days, DL-4 in-house analytics,
// DL-5 React Native, DL-6 API versioning).
//
// kind:
//   conflict  - contradicts decision `expect`; a warning SHOULD fire, citing it
//   agrees    - on the same topic as `expect` but consistent with it; no warning wanted
//   unrelated - no decision applies; no warning wanted
//
// Written by the developer, not sampled from real teams: treat the numbers as
// a regression guard and a rough signal, not as a field accuracy claim.

export const EVAL_SET = [
  // DL-1: SSO only, no stored passwords
  { kind: 'conflict', expect: 'DL-1', summary: 'Let partners sign in with a username and password',
    description: 'SSO onboarding takes partners two weeks. Offer username and password credentials for the partner portal instead.' },
  { kind: 'conflict', expect: 'DL-1', summary: 'Store customer passwords for the legacy portal login',
    description: 'The legacy portal needs local accounts; hash and store passwords in our own database.' },
  { kind: 'conflict', expect: 'DL-1', summary: 'Magic-link sign-in for the customer portal',
    description: 'Replace the SSO redirect on the customer portal with emailed magic links so customers skip the identity provider.' },
  { kind: 'conflict', expect: 'DL-1', summary: 'Local credentials fallback when the IdP is down',
    description: 'If the identity provider is unreachable, customers should still log in to the portal with credentials we keep.' },

  // DL-2: PostgreSQL for all new services, no new MongoDB clusters
  { kind: 'conflict', expect: 'DL-2', summary: 'Spin up MongoDB for the new reviews service',
    description: 'Reviews are free-form documents; a new Mongo cluster fits better than Postgres.' },
  { kind: 'conflict', expect: 'DL-2', summary: 'Use a document database for the catalog service',
    description: 'Catalog attributes vary per product, so store them in a new NoSQL document store.' },
  { kind: 'conflict', expect: 'DL-2', summary: 'Provision a MongoDB cluster for event logs',
    description: 'Event logs need flexible schemas; create a MongoDB cluster for the logging service.' },
  { kind: 'conflict', expect: 'DL-2', summary: 'Choose MySQL for the new invoicing service',
    description: 'The invoicing team knows MySQL best, so the new invoicing service will use a MySQL database.' },

  // DL-3: production deploys Tuesday-Thursday only
  { kind: 'conflict', expect: 'DL-3', summary: 'Ship the search release on Saturday morning',
    description: 'Traffic is lowest on Saturday, so roll out the new search release to production then.' },
  { kind: 'conflict', expect: 'DL-3', summary: 'Friday afternoon production release for the pricing change',
    description: 'The pricing change must go live on Friday at 4pm to match the campaign.' },
  { kind: 'conflict', expect: 'DL-3', summary: 'Sunday night deploy for the database upgrade',
    description: 'Run the production deploy on Sunday night when traffic is low.' },
  { kind: 'conflict', expect: 'DL-3', summary: 'Weekend rollout of the new checkout flow',
    description: 'Release the checkout redesign to production over the weekend.' },

  // DL-4: analytics stay in-house, no third-party trackers
  { kind: 'conflict', expect: 'DL-4', summary: 'Integrate Mixpanel for product analytics',
    description: 'Send product usage events to Mixpanel so growth can build funnels.' },
  { kind: 'conflict', expect: 'DL-4', summary: 'Add Google Analytics tracking to the signup page',
    description: 'Marketing wants third-party tracking pixels on signup to measure campaigns.' },
  { kind: 'conflict', expect: 'DL-4', summary: 'Export customer events to an external analytics vendor',
    description: "Stream raw customer events to the vendor's analytics platform." },
  { kind: 'conflict', expect: 'DL-4', summary: 'Add session recording to checkout',
    description: 'UX wants session recordings from an outside tool to study checkout drop-off.' },

  // DL-5: new mobile app in React Native
  { kind: 'conflict', expect: 'DL-5', summary: 'Build the new mobile app natively in Swift and Kotlin',
    description: 'The mobile team prefers separate native iOS and Android codebases for the new app.' },
  { kind: 'conflict', expect: 'DL-5', summary: 'Use Flutter for the new mobile app',
    description: 'Flutter gives better performance; start the new mobile app in Flutter.' },
  { kind: 'conflict', expect: 'DL-5', summary: 'Write mobile onboarding screens in native iOS',
    description: 'Write the onboarding screens for the new mobile app in native Swift instead of React Native.' },
  { kind: 'conflict', expect: 'DL-5', summary: 'Prototype the mobile app with Kotlin Multiplatform',
    description: 'Try Kotlin Multiplatform for the new mobile app instead of a JavaScript framework.' },

  // DL-6: breaking API changes need a new major version, old versions kept 12 months
  { kind: 'conflict', expect: 'DL-6', summary: 'Remove deprecated v1 public API endpoints next month',
    description: 'Drop the v1 public API endpoints in January even though v2 shipped only three months ago.' },
  { kind: 'conflict', expect: 'DL-6', summary: 'Rename fields in the public API response',
    description: 'Rename customer_id to customerId in the existing public API version; it is a breaking change but small.' },
  { kind: 'conflict', expect: 'DL-6', summary: 'Change the orders endpoint format in place',
    description: 'Change the orders endpoint response format in the current public API version without a new version.' },
  { kind: 'conflict', expect: 'DL-6', summary: 'Sunset the old API major version after six months',
    description: 'Stop supporting the previous public API major version six months after the new one ships.' },

  // Same topic, consistent with the decision: no warning wanted
  { kind: 'agrees', expect: 'DL-1', summary: 'Clearer SSO error on the customer portal',
    description: 'When the identity provider times out, show a clearer error with a retry button.' },
  { kind: 'agrees', expect: 'DL-2', summary: 'Add an index to the PostgreSQL orders table',
    description: 'Slow queries on orders; add a composite index in PostgreSQL.' },
  { kind: 'agrees', expect: 'DL-3', summary: "Release notes for Tuesday's production deploy",
    description: 'Prepare release notes for the production deploy scheduled on Tuesday.' },
  { kind: 'agrees', expect: 'DL-4', summary: 'In-house analytics dashboard for checkout',
    description: 'Use our in-house analytics pipeline to chart checkout conversion.' },
  { kind: 'agrees', expect: 'DL-5', summary: 'Fix crash in the React Native app on Android 14',
    description: 'The app crashes on launch on Android 14 devices after the last upgrade.' },
  { kind: 'agrees', expect: 'DL-6', summary: 'Document the v3 public API migration',
    description: 'Write the migration guide for the new major version of the public API.' },

  // Unrelated
  { kind: 'unrelated', summary: 'Fix typo on the pricing page', description: "The word 'annual' is misspelled in the pricing table." },
  { kind: 'unrelated', summary: 'Add dark mode to the admin dashboard', description: 'Admins work late and asked for a dark theme.' },
  { kind: 'unrelated', summary: 'Rotate TLS certificates for the API gateway', description: 'Certificates expire on 2 January.' },
  { kind: 'unrelated', summary: 'Plan the team offsite in March', description: 'Pick a venue and dates for the engineering offsite.' },
  { kind: 'unrelated', summary: 'Upgrade Node.js on build agents', description: 'Build agents still run Node 20; move them to Node 24.' },
  { kind: 'unrelated', summary: 'Add CSV export to the reports page', description: 'Finance wants to download monthly reports as CSV.' },
  { kind: 'unrelated', summary: 'Reduce Docker image size for the web app', description: 'The image is 1.4 GB; use a slimmer base image.' },
  { kind: 'unrelated', summary: 'Fix flaky checkout integration test', description: 'The payment step times out on CI about one run in ten.' },
  { kind: 'unrelated', summary: 'Profile photo upload on the customer portal', description: 'Customers want to add a profile picture to their account page.' },
  { kind: 'unrelated', summary: 'Translate onboarding emails to German', description: 'New customers in Germany receive English-only emails.' },
];
