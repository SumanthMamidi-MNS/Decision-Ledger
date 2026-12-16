// Prints warning quality on the labelled evaluation set: npm run eval
// Add --verbose to list every case.

import { runEval } from './eval-lib.mjs';

const { rows, metrics } = await runEval();
const verbose = process.argv.includes('--verbose');

if (verbose) {
  for (const r of rows) {
    const ok =
      r.kind === 'conflict' ? r.warned && r.warnedAbout.includes(r.expect) : !r.warned;
    console.log(
      `${ok ? 'ok  ' : 'MISS'} ${r.kind.padEnd(9)} expect=${String(r.expect ?? '-').padEnd(5)} ` +
        `top=${String(r.top ?? '-').padEnd(5)} score=${r.topScore.toFixed(3)} warned=${r.warned ? r.warnedAbout.join(',') : 'no'}  ${r.summary}`,
    );
  }
  console.log('');
}

console.log(`Decision Ledger evaluation: ${metrics.cases} labelled issues, ${metrics.conflicts} real conflicts`);
console.log(`  Warning precision  ${metrics.summary.alertPrecision}  (warnings that cite the right decision)`);
console.log(`  Warning recall     ${metrics.summary.alertRecall}  (conflicts that got a warning)`);
console.log(`  Panel top-1        ${metrics.summary.panelTop1}  (conflicts where the panel ranks the right decision first)`);
console.log(`  False alarms       ${metrics.summary.falseAlarms}  (agreeing or unrelated issues that got a warning)`);
