import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Heading,
  Inline,
  LoadingButton,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  TextArea,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { DecisionCard } from './components.jsx';

function RecordForm({ onRecorded }) {
  const [quote, setQuote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async () => {
    setBusy(true);
    setResult(null);
    try {
      const res = await invoke('recordDecision', { quote });
      setResult(res);
      if (res.ok) {
        setQuote('');
        onRecorded();
      }
    } catch (e) {
      setResult({ ok: false, reason: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack space="space.100">
      <Heading size="xsmall">Record a decision from this issue</Heading>
      <Text size="small" color="color.text.subtle">
        Paste the exact sentence from the description or a comment. It is checked word-for-word
        before it is saved.
      </Text>
      <TextArea
        value={quote}
        onChange={(e) => setQuote(e.target.value)}
        placeholder="e.g. Decision: all customer logins go through SSO."
        minimumRows={2}
        resize="vertical"
      />
      <Inline>
        <LoadingButton isLoading={busy} isDisabled={!quote.trim()} onClick={submit}>
          Verify and record
        </LoadingButton>
      </Inline>
      {result && result.ok && (
        <SectionMessage appearance="success" title={result.created ? 'Decision recorded' : 'Already recorded'}>
          <Text>Quote verified against this issue.</Text>
        </SectionMessage>
      )}
      {result && !result.ok && (
        <SectionMessage appearance="error" title="Not recorded">
          <Text>{result.reason}</Text>
        </SectionMessage>
      )}
    </Stack>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    try {
      const res = await invoke('getPanelData');
      if (res?.error) setError(res.error);
      else setData(res);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const scan = async () => {
    setScanning(true);
    setScanResult(null);
    try {
      setScanResult(await invoke('scanProject'));
      await load();
    } catch (e) {
      setScanResult({ error: e.message });
    } finally {
      setScanning(false);
    }
  };

  if (error) {
    return (
      <SectionMessage appearance="error" title="Decision Ledger could not load">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }
  if (!data) return <Spinner label="Checking past decisions" />;

  const conflicts = data.related.filter((d) => d.status === 'verified');
  const outdated = data.related.filter((d) => d.status === 'stale' || d.status === 'missing');
  const replaced = data.related.filter((d) => d.status === 'superseded');

  return (
    <Stack space="space.200">
      {conflicts.length > 0 ? (
        <SectionMessage
          appearance="warning"
          title={`${conflicts.length} past decision${conflicts.length > 1 ? 's' : ''} may apply to this issue`}
        >
          <Text>Check these before starting work, so a settled question is not reopened by accident.</Text>
        </SectionMessage>
      ) : (
        <Text color="color.text.subtle">
          No related decisions found among {data.totalDecisions} recorded.
          {data.totalDecisions === 0 ? ' Scan the project to collect decisions from issue comments.' : ''}
        </Text>
      )}

      {conflicts.length > 0 && (
        <Stack space="space.100">
          {conflicts.map((d) => (
            <DecisionCard key={d.id} decision={d} />
          ))}
        </Stack>
      )}

      {outdated.length > 0 && (
        <Stack space="space.100">
          <Heading size="xsmall">Needs re-confirmation</Heading>
          <Text size="small" color="color.text.subtle">
            The quoted text was edited or deleted since it was recorded.
          </Text>
          {outdated.map((d) => (
            <DecisionCard key={d.id} decision={d} />
          ))}
        </Stack>
      )}

      {replaced.length > 0 && (
        <Stack space="space.100">
          <Heading size="xsmall">Replaced by a later decision</Heading>
          <Text size="small" color="color.text.subtle">
            These no longer apply; follow the newer decision instead.
          </Text>
          {replaced.map((d) => (
            <DecisionCard key={d.id} decision={d} />
          ))}
        </Stack>
      )}

      {data.recordedHere.length > 0 && (
        <Stack space="space.100">
          <Heading size="xsmall">Decided on this issue</Heading>
          {data.recordedHere.map((d) => (
            <DecisionCard key={d.id} decision={d} />
          ))}
        </Stack>
      )}

      <Inline space="space.100" shouldWrap>
        <LoadingButton appearance="default" isLoading={scanning} onClick={scan}>
          Scan project for decisions
        </LoadingButton>
        <Button appearance="subtle" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Hide' : 'Record a decision'}
        </Button>
      </Inline>

      {scanResult && !scanResult.error && (
        <Text size="small" color="color.text.subtle">
          <Strong>Scan complete:</Strong> {scanResult.issuesScanned} issues read,{' '}
          {scanResult.decisionsFound} decisions found, {scanResult.decisionsAdded} new.
        </Text>
      )}
      {scanResult?.error && (
        <SectionMessage appearance="error" title="Scan failed">
          <Text>{scanResult.error}</Text>
        </SectionMessage>
      )}

      {showForm && <RecordForm onRecorded={load} />}
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
