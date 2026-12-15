// Finds decision statements in free text. Returned quotes are exact substrings
// of the input, so they verify by construction.

const MARKERS = [
  /^\s*(?:final\s+)?decision\s*[:\-–]/i,
  /\b(?:final\s+)?decision\s*:/i,
  /^\s*decided\s*[:\-–]/i,
  /^\s*agreed\s*[:\-–]/i,
  /^\s*resolution\s*[:\-–]/i,
  /\bwe(?:'ve| have)?\s+(?:decided|agreed|chose|chosen|settled on)\b/i,
  /\b(?:team|we)\s+(?:will|won't|will not)\s+(?:no longer|not|only)\b/i,
  /\bgoing forward,?\s+(?:we|all|the team)\b/i,
  /\bit (?:was|has been) (?:decided|agreed)\b/i,
];

const MIN_LEN = 20;
const MAX_LEN = 400;

/** Splits text into sentence-like segments, keeping each segment's exact text. */
export function segments(text) {
  const out = [];
  for (const line of String(text ?? '').split(/\n+/)) {
    // Split after . ! ? when followed by space + capital/quote/digit.
    const parts = line.split(/(?<=[.!?])\s+(?=["'(\d\p{Lu}])/u);
    for (const p of parts) {
      const s = p.trim();
      if (s) out.push(s);
    }
  }
  return out;
}

/** True if a sentence reads like a recorded decision. */
export function isDecision(sentence) {
  return MARKERS.some((re) => re.test(sentence));
}

/**
 * @param {string} text plain text
 * @returns {string[]} distinct decision sentences, exact substrings of text
 */
export function extractDecisions(text) {
  const seen = new Set();
  const found = [];
  for (const s of segments(text)) {
    if (s.length < MIN_LEN || s.length > MAX_LEN) continue;
    if (!isDecision(s)) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    found.push(s);
  }
  return found;
}
