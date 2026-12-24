const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const ROOT_DIR = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const MASTER_DIR = path.join(REPORTS_DIR, 'master');
fs.mkdirSync(MASTER_DIR, { recursive: true });

function readJsonSafe(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {
    // ignore malformed or missing report
  }
  return null;
}

function extractMochawesomeTests(reportJson) {
  const rows = [];
  if (!reportJson || !Array.isArray(reportJson.results)) return rows;

  function walkSuite(suite, parentTitle = '') {
    const suiteTitle = suite.title ? (parentTitle ? `${parentTitle} > ${suite.title}` : suite.title) : parentTitle;
    for (const t of suite.tests || []) {
      rows.push({
        Suite: suiteTitle || 'Root',
        TestCase: t.title || '',
        Status: t.pass ? 'Passed' : t.fail ? 'Failed' : t.pending ? 'Skipped' : 'Unknown',
        DurationMs: t.duration || 0,
        Error: t.err?.message || '',
      });
    }
    for (const child of suite.suites || []) {
      walkSuite(child, suiteTitle);
    }
  }

  for (const res of reportJson.results) {
    walkSuite(res);
  }
  return rows;
}

const webReport = readJsonSafe(path.join(REPORTS_DIR, 'web', 'web-e2e-report.json'));
const androidReport = readJsonSafe(path.join(REPORTS_DIR, 'android', 'android-e2e-report.json'));
const securityReport = readJsonSafe(path.join(REPORTS_DIR, 'security', 'security-report.json'));
const loadReport = readJsonSafe(path.join(REPORTS_DIR, 'load', 'load-report.json'));

const webTests = extractMochawesomeTests(webReport);
const androidTests = extractMochawesomeTests(androidReport);

const webStats = {
  total: webReport?.stats?.tests ?? webTests.length,
  passed: webReport?.stats?.passes ?? webTests.filter((t) => t.Status === 'Passed').length,
  failed: webReport?.stats?.failures ?? webTests.filter((t) => t.Status === 'Failed').length,
  skipped: webReport?.stats?.pending ?? webTests.filter((t) => t.Status === 'Skipped').length,
};

const androidStats = {
  total: androidReport?.stats?.tests ?? androidTests.length,
  passed: androidReport?.stats?.passes ?? androidTests.filter((t) => t.Status === 'Passed').length,
  failed: androidReport?.stats?.failures ?? androidTests.filter((t) => t.Status === 'Failed').length,
  skipped: androidReport?.stats?.pending ?? androidTests.filter((t) => t.Status === 'Skipped').length,
};

const securityRows = [];
if (securityReport) {
  for (const audit of securityReport.npmAudit || []) {
    const m = audit.metadata || {};
    const critical = m.critical || 0;
    const high = m.high || 0;
    securityRows.push({
      Check: `npm audit (${audit.label})`,
      Critical: critical,
      High: high,
      Moderate: m.moderate || 0,
      Low: m.low || 0,
      Status: critical === 0 ? 'Passed' : 'Failed',
    });
  }
  securityRows.push({
    Check: 'Static Source Security Scan (web-app/src)',
    Critical: (securityReport.staticFindings || []).length,
    High: 0,
    Moderate: 0,
    Low: 0,
    Status: (securityReport.staticFindings || []).length === 0 ? 'Passed' : 'Failed',
  });
}

const securityStats = {
  total: securityRows.length,
  passed: securityRows.filter((r) => r.Status === 'Passed').length,
  failed: securityRows.filter((r) => r.Status === 'Failed').length,
  skipped: 0,
};

const loadRows = loadReport
  ? [
      {
        TargetURL: loadReport.url,
        Connections: loadReport.connections,
        DurationSec: loadReport.durationSeconds,
        TotalRequests: loadReport.requestsTotal,
        ReqPerSecAvg: loadReport.requestsPerSecAvg,
        LatencyAvgMs: loadReport.latencyMsAvg,
        LatencyP99Ms: loadReport.latencyMsP99,
        Errors: loadReport.errors,
        Timeouts: loadReport.timeouts,
        Non2xx: loadReport.non2xx,
        Status: loadReport.errors === 0 && loadReport.timeouts === 0 ? 'Passed' : 'Failed',
      },
    ]
  : [];

const loadStats = {
  total: loadRows.length,
  passed: loadRows.filter((r) => r.Status === 'Passed').length,
  failed: loadRows.filter((r) => r.Status === 'Failed').length,
  skipped: 0,
};

const suites = [
  { name: 'Appium (Android E2E)', ...androidStats },
  { name: 'Selenium (Web E2E)', ...webStats },
  { name: 'Security', ...securityStats },
  { name: 'Load', ...loadStats },
];

const totalDesigned = suites.reduce((sum, s) => sum + s.total, 0);
const totalPassed = suites.reduce((sum, s) => sum + s.passed, 0);
const totalFailed = suites.reduce((sum, s) => sum + s.failed, 0);
const totalSkipped = suites.reduce((sum, s) => sum + s.skipped, 0);
const executed = totalDesigned - totalSkipped;
const passRate = executed > 0 ? ((totalPassed / executed) * 100).toFixed(2) : '0.00';

// 1. Markdown Summary Table (matches GitHub Actions Job Summary)
const md = [
  '## FIR Clarity — Master Test Report',
  '',
  '| Metric | Value |',
  '| :--- | :--- |',
  `| Total Unique Designed | ${totalDesigned} |`,
  `| Executed | ${executed} |`,
  `| Passed | ${totalPassed} |`,
  `| Failed | ${totalFailed} |`,
  '| Blocked | 0 |',
  `| Skipped | ${totalSkipped} |`,
  `| Pass Rate | ${passRate}% |`,
  '',
  '### Suite Breakdown',
  '',
  '| Suite | Total | Passed | Failed | Skipped |',
  '| :--- | :---: | :---: | :---: | :---: |',
  ...suites.map((s) => `| ${s.name} | ${s.total} | ${s.passed} | ${s.failed} | ${s.skipped} |`),
  '',
].join('\n');

fs.writeFileSync(path.join(MASTER_DIR, 'master-summary.md'), md);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
}

// 2. Excel Workbook (.xlsx)
const wb = XLSX.utils.book_new();

const summarySheetData = [
  ['FIR Clarity — Master Test Report'],
  ['Generated At', new Date().toISOString()],
  [],
  ['Metric', 'Value'],
  ['Total Unique Designed', totalDesigned],
  ['Executed', executed],
  ['Passed', totalPassed],
  ['Failed', totalFailed],
  ['Blocked', 0],
  ['Skipped', totalSkipped],
  ['Pass Rate', `${passRate}%`],
  [],
  ['Suite Breakdown'],
  ['Suite', 'Total', 'Passed', 'Failed', 'Skipped'],
  ...suites.map((s) => [s.name, s.total, s.passed, s.failed, s.skipped]),
];

XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summarySheetData), 'Summary');
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(webTests.length ? webTests : [{ Info: 'No Selenium report found' }]),
  'Selenium_Web_E2E'
);
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(androidTests.length ? androidTests : [{ Info: 'No Appium report found' }]),
  'Appium_Android_E2E'
);
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(securityRows.length ? securityRows : [{ Info: 'No Security report found' }]),
  'Security_Audit'
);
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(loadRows.length ? loadRows : [{ Info: 'No Load report found' }]),
  'Load_Test'
);

const xlsxPath = path.join(MASTER_DIR, 'FIR_Clarity_Master_QA_Report.xlsx');
XLSX.writeFile(wb, xlsxPath);

console.log(md);
console.log(`Excel report written to: ${xlsxPath}`);
