// Regression guard on warning quality over the labelled evaluation set.
// Thresholds sit just under the measured values (see docs/evaluation.md).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEval } from '../scripts/eval-lib.mjs';

test('evaluation: warning quality stays above the recorded baseline', async () => {
  const { rows, metrics } = await runEval();
  assert.ok(metrics.alertRecall >= 0.85, `recall ${metrics.summary.alertRecall}`);
  assert.ok(metrics.alertPrecision >= 0.8, `precision ${metrics.summary.alertPrecision}`);
  assert.ok(metrics.panelTop1 >= 0.9, `top-1 ${metrics.summary.panelTop1}`);
  const unrelatedAlerts = rows.filter((r) => r.kind === 'unrelated' && r.warned);
  assert.deepEqual(unrelatedAlerts.map((r) => r.summary), [], 'unrelated issues must never be warned');
});
