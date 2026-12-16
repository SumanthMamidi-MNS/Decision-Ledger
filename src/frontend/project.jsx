import React, { useEffect, useMemo, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  EmptyState,
  Inline,
  Lozenge,
  LoadingButton,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  Textfield,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { DecisionCard, STATUS_UI } from './components.jsx';

const pageStyle = xcss({ padding: 'space.300' });

function StatusFilter({ counts, active, onChange }) {
  const options = [
    { key: 'all', label: `All ${counts.all}` },
    ...Object.entries(STATUS_UI).map(([key, ui]) => ({ key, label: `${ui.label} ${counts[key] ?? 0}` })),
  ];
  return (
    <Inline space="space.075" shouldWrap>
      {options.map((o) => (
        <Button key={o.key} appearance={active === o.key ? 'primary' : 'subtle'} onClick={() => onChange(o.key)}>
          {o.label}
        </Button>
      ))}
    </Inline>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const load = async () => {
    setBusy(true);
    try {
      const res = await invoke('getProjectDecisions');
      if (res?.error) setError(res.error);
      else setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const scan = async () => {
    setBusy(true);
    setScanResult(null);
    try {
      setScanResult(await invoke('scanProject'));
    } catch (e) {
      setScanResult({ error: e.message });
    }
    await load();
  };

  const counts = useMemo(() => {
    const c = { all: data?.decisions.length ?? 0 };
    for (const d of data?.decisions ?? []) c[d.status] = (c[d.status] ?? 0) + 1;
    return c;
  }, [data]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.decisions ?? []).filter(
      (d) =>
        (status === 'all' || d.status === status) &&
        (!q || `${d.quote} ${d.issueKey} ${d.issueSummary} ${d.author}`.toLowerCase().includes(q)),
    );
  }, [data, query, status]);

  if (error) {
    return (
      <SectionMessage appearance="error" title="Decision Ledger could not load">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }
  if (!data) return <Spinner label="Re-verifying decisions" />;

  const needsAttention = (counts.stale ?? 0) + (counts.missing ?? 0);

  return (
    <Box xcss={pageStyle}>
      <Stack space="space.250">
        <Stack space="space.100">
          <Inline space="space.100" alignBlock="center">
            <Lozenge appearance="new">{data.projectKey}</Lozenge>
            <Text weight="medium">{counts.all} recorded decisions</Text>
          </Inline>
          <Text color="color.text.subtle">
            Every decision your team made in this project, each backed by an exact quote. Each quote
            was re-checked against its source when this page loaded.
          </Text>
        </Stack>

        {needsAttention > 0 && (
          <SectionMessage appearance="warning" title={`${needsAttention} decision${needsAttention > 1 ? 's' : ''} need re-confirmation`}>
            <Text>The quoted text was edited or deleted after the decision was recorded.</Text>
          </SectionMessage>
        )}

        <Inline space="space.100" shouldWrap>
          <LoadingButton appearance="primary" isLoading={busy} onClick={scan}>
            Scan project for decisions
          </LoadingButton>
          <Button appearance="default" isDisabled={busy} onClick={load}>
            Re-verify all
          </Button>
        </Inline>
        {scanResult && !scanResult.error && (
          <Text size="small" color="color.text.subtle">
            Scan complete: {scanResult.issuesScanned} issues read, {scanResult.decisionsFound} decisions
            found, {scanResult.decisionsAdded} new.
          </Text>
        )}
        {scanResult?.error && (
          <SectionMessage appearance="error" title="Scan failed">
            <Text>{scanResult.error}</Text>
          </SectionMessage>
        )}

        {counts.all === 0 ? (
          <EmptyState
            header="No decisions recorded yet"
            description="Scan the project to collect decisions from issue descriptions and comments."
          />
        ) : (
          <Stack space="space.150">
            <Textfield
              placeholder="Filter by topic, issue, author..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <StatusFilter counts={counts} active={status} onChange={setStatus} />
            {visible.length === 0 ? (
              <Text color="color.text.subtle">No decisions match this filter.</Text>
            ) : (
              visible.map((d) => <DecisionCard key={d.id} decision={d} />)
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
