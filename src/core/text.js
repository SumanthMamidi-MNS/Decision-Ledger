// Text normalisation, tokenising and relevance scoring. Pure functions.

/**
 * Normalises text for verbatim comparison: unifies quote/dash characters,
 * collapses whitespace and lower-cases. Wording must still match exactly.
 */
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFKC')
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″]/g, '"')
    .replace(/[‐-―−]/g, '-')
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const STOPWORDS = new Set(
  (
    'a an and are as at be been but by can could did do does for from had has have he her his ' +
    'how i if in into is it its just let me more most my no not of on or our out over she should ' +
    'so some than that the their them then there these they this to too under up us very was we ' +
    'were what when where which while who why will with would you your also all any each other ' +
    'decided decision decide agreed agree going forward use using used need needs make made new ' +
    'issue ticket please team now one get got'
  ).split(' '),
);

// Stemmed term -> canonical term, so different words for the same thing meet.
// Kept small and conservative; measured with `npm run eval` (see docs/evaluation.md).
const SYNONYM_GROUPS = {
  weekend: ['saturday', 'sunday', 'weekend'],
  password: ['password', 'passwd', 'credential'],
  sso: ['sso', 'idp'],
  mongodb: ['mongo', 'mongodb', 'nosql'],
  postgresql: ['postgr', 'postgresql'],
  deploy: ['deploy', 'deployment', 'releas', 'rollout'],
  production: ['prod', 'production'],
  tracker: ['track', 'tracker', 'pixel'],
  third: ['third', 'external', 'vendor'],
};
const CANONICAL = new Map(
  Object.entries(SYNONYM_GROUPS).flatMap(([canon, terms]) => terms.map((t) => [t, canon])),
);

/** Splits text into lower-case content words (length > 2, no stopwords), stemmed and canonicalised. */
export function tokenize(text) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .map(stem)
    .map((w) => CANONICAL.get(w) ?? w);
}

/** Very small suffix stemmer so "migrating"/"migration"/"migrate" meet. */
export function stem(word) {
  return word
    .replace(/(ations?|ings?|ed|es|s)$/, '')
    .replace(/e$/, '')
    .replace(/at$/, '');
}

/**
 * Scores how related a decision is to a query text.
 * Weighted overlap: rarer terms (lower document frequency) count more.
 *
 * @param {string[]} queryTokens tokens of the issue / query
 * @param {string[]} docTokens tokens of the decision
 * @param {Map<string, number>} [docFreq] term -> number of decisions containing it
 * @param {number} [totalDocs] number of decisions
 * @returns {{score: number, matched: string[]}}
 */
export function relevance(queryTokens, docTokens, docFreq = new Map(), totalDocs = 1) {
  const q = new Set(queryTokens);
  const d = new Set(docTokens);
  if (q.size === 0 || d.size === 0) return { score: 0, matched: [] };

  const matched = [...d].filter((t) => q.has(t));
  const idf = (t) => Math.log(1 + totalDocs / (1 + (docFreq.get(t) ?? 0))) + 0.5;
  const hit = matched.reduce((sum, t) => sum + idf(t), 0);
  const all = [...d].reduce((sum, t) => sum + idf(t), 0);
  // Fraction of the decision's weighted vocabulary present in the query.
  return { score: all === 0 ? 0 : hit / all, matched };
}

/** Builds a document-frequency map over token lists. */
export function documentFrequency(tokenLists) {
  const df = new Map();
  for (const tokens of tokenLists) {
    for (const t of new Set(tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  }
  return df;
}
