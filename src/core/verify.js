// Deterministic quote verification: a quote is accepted only if it appears
// verbatim (after whitespace/quote-character normalisation) in its source.

import { normalize } from './text.js';

export const STATUS = Object.freeze({
  VERIFIED: 'verified',
  STALE: 'stale',
  MISSING: 'missing',
  // Still verbatim in its source, but a later verified decision says it replaces it.
  SUPERSEDED: 'superseded',
});

const MIN_QUOTE_LEN = 15;

/**
 * Checks a proposed quote before it is recorded.
 * @param {string} quote
 * @param {string} sourceText
 * @returns {{ok: true} | {ok: false, reason: string}}
 */
export function checkQuote(quote, sourceText) {
  const q = normalize(quote).replace(/^["']|["']$/g, '');
  if (q.length < MIN_QUOTE_LEN) {
    return { ok: false, reason: `Quote is too short (minimum ${MIN_QUOTE_LEN} characters).` };
  }
  if (!normalize(sourceText).includes(q)) {
    return {
      ok: false,
      reason:
        'Quote not found word-for-word in the issue description or comments. ' +
        'Copy the exact sentence; paraphrases are not accepted.',
    };
  }
  return { ok: true };
}

/**
 * Re-checks a stored decision against the current source.
 * @param {string} quote
 * @param {string|null} currentSourceText null when the source no longer exists
 * @returns {'verified'|'stale'|'missing'}
 */
export function verifyStatus(quote, currentSourceText) {
  if (currentSourceText == null) return STATUS.MISSING;
  return normalize(currentSourceText).includes(normalize(quote).replace(/^["']|["']$/g, ''))
    ? STATUS.VERIFIED
    : STATUS.STALE;
}
