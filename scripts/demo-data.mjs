// Demo scenario shared by the seed script and tests.

// Past work: each has a decision in a comment (or description).
export const SETTLED = [
  {
    summary: 'Choose authentication for the customer portal',
    description: 'Options discussed: email + password, magic links, single sign-on through our identity provider.',
    comments: [
      'Security flagged password storage as our biggest audit risk last quarter.',
      'After the security review on 3 Oct, decision: all customer portal logins go through SSO with our identity provider, and we will not store passwords.',
    ],
  },
  {
    summary: 'Pick the primary database for the orders service',
    description: 'We currently run both PostgreSQL and MongoDB, which doubles on-call load.',
    comments: [
      'We decided to standardise on PostgreSQL for all new services; no new MongoDB clusters will be created.',
    ],
  },
  {
    summary: 'Release cadence after the November checkout outage',
    description: 'The outage started with a Friday 6pm deploy and nobody was around to roll back.',
    comments: ['Agreed: production deploys happen only Tuesday to Thursday, never on Fridays or weekends.'],
  },
  {
    summary: 'Product analytics vendor evaluation',
    description: 'Legal raised GDPR concerns about sending raw customer events to outside vendors.',
    comments: [
      'Final decision: product analytics stay in-house and we will not send customer events to third-party trackers.',
    ],
  },
  {
    summary: 'Framework for the new mobile app',
    description: 'Native iOS + Android teams vs one cross-platform codebase.',
    comments: ['We have decided to build the new mobile app in React Native so web engineers can contribute.'],
  },
  {
    summary: 'Public API versioning policy',
    description:
      'Decision: breaking changes to the public API ship as a new major version, and existing versions stay supported for 12 months.',
    comments: [],
  },
  {
    summary: 'Update onboarding checklist for new engineers',
    description: 'Add the VPN setup steps and the on-call shadowing week.',
    comments: ['Looks good, I added the VPN screenshots.'],
  },
];

// New work that contradicts the settled decisions without saying so.
export const NEW_WORK = [
  {
    summary: 'Add email and password login for the partner portal',
    description: 'Partners find SSO setup slow. Add a simple email + password login form as an alternative.',
  },
  {
    summary: 'Create a MongoDB cluster for the recommendations service',
    description: 'Recommendations data is document-shaped, so a new MongoDB cluster seems like the fastest path.',
  },
  {
    summary: 'Deploy the checkout hotfix to production on Friday evening',
    description: 'Marketing wants the discount banner fix live before the weekend sale, so deploy Friday at 7pm.',
  },
  {
    summary: 'Add a third-party analytics SDK to the checkout funnel',
    description: 'Growth team wants funnel tracking; send checkout events to an external analytics tracker.',
  },
];
