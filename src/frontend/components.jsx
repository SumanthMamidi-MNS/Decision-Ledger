import React from 'react';
import { Box, Em, Inline, Link, Lozenge, Stack, Text, xcss } from '@forge/react';

export const STATUS_UI = {
  verified: { label: 'Verified', appearance: 'success' },
  stale: { label: 'Source changed', appearance: 'moved' },
  missing: { label: 'Source deleted', appearance: 'removed' },
  superseded: { label: 'Replaced', appearance: 'default' },
};

export const cardStyle = xcss({
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius',
  padding: 'space.150',
});

export const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function DecisionCard({ decision }) {
  const ui = STATUS_UI[decision.status] ?? STATUS_UI.missing;
  const source = decision.sourceType === 'comment' ? 'comment' : 'description';
  return (
    <Box xcss={cardStyle}>
      <Stack space="space.075">
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Lozenge appearance={ui.appearance}>{ui.label}</Lozenge>
          <Link href={decision.url} openNewTab>
            {decision.issueKey}
          </Link>
          <Text size="small" color="color.text.subtle">
            {decision.issueSummary}
          </Text>
        </Inline>
        <Text>
          <Em>“{decision.quote}”</Em>
        </Text>
        <Text size="small" color="color.text.subtle">
          {`${source} by ${decision.author}${decision.decidedAt ? ` · ${formatDate(decision.decidedAt)}` : ''}`}
          {decision.matchedTerms?.length ? ` · matched: ${decision.matchedTerms.join(', ')}` : ''}
        </Text>
        {decision.supersededBy && (
          <Text size="small">
            Replaced by{' '}
            <Link href={decision.supersededBy.url} openNewTab>
              {decision.supersededBy.issueKey}
            </Link>
            : <Em>“{decision.supersededBy.quote}”</Em>
          </Text>
        )}
      </Stack>
    </Box>
  );
}
