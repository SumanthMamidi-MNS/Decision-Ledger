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
