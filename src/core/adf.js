// Converts Atlassian Document Format (ADF) to plain text.
// Jira REST v3 returns descriptions and comments as ADF JSON trees.

const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'blockquote',
  'codeBlock',
  'listItem',
  'panel',
  'tableCell',
  'tableHeader',
  'decisionItem',
  'taskItem',
]);

/**
 * @param {unknown} node ADF node, ADF doc, plain string, or null.
 * @returns {string} Plain text; block nodes are separated by newlines.
 */
export function adfToText(node) {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join('');
  if (typeof node !== 'object') return '';

  switch (node.type) {
    case 'text':
      return node.text ?? '';
    case 'hardBreak':
      return '\n';
    case 'mention':
      return node.attrs?.text ?? '@user';
    case 'emoji':
      return node.attrs?.text ?? node.attrs?.shortName ?? '';
    case 'inlineCard':
    case 'blockCard':
      return node.attrs?.url ?? '';
    default: {
      const inner = adfToText(node.content ?? []);
      return BLOCK_TYPES.has(node.type) ? `${inner}\n` : inner;
    }
  }
}

const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
const p = (...content) => ({ type: 'paragraph', content });

/**
 * Builds the ADF body of the warning comment posted on a new issue.
 * @param {Array<{issueKey: string, issueSummary: string, quote: string, author: string, url?: string}>} decisions
 */
export function buildWarningAdf(decisions) {
  const n = decisions.length;
  const items = decisions.map((d) => ({
    type: 'listItem',
    content: [
      p(
        d.url ? t(d.issueKey, [{ type: 'link', attrs: { href: d.url } }]) : t(d.issueKey),
        t(` (${d.issueSummary}), ${d.author}: `),
        t(`"${d.quote}"`, [{ type: 'em' }]),
      ),
    ],
  }));
  return {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'panel',
        attrs: { panelType: 'warning' },
        content: [
          p(
            t('Decision Ledger: ', [{ type: 'strong' }]),
            t(`this issue may conflict with ${n} past decision${n > 1 ? 's' : ''}. `),
            t('Each quote below was verified against its source just now.'),
          ),
          { type: 'bulletList', content: items },
          p(t('If the decision should change, reopen the original discussion so the record stays accurate.')),
        ],
      },
    ],
  };
}
