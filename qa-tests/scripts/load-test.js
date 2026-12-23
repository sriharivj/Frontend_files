const fs = require('fs');
const path = require('path');
const autocannon = require('autocannon');

const TARGET_URL = process.env.LOAD_TARGET_URL || 'http://127.0.0.1:5173';
const CONNECTIONS = Number(process.env.LOAD_CONNECTIONS || 25);
const DURATION = Number(process.env.LOAD_DURATION || 10);

const REPORT_DIR = path.resolve(__dirname, '..', 'reports', 'load');
fs.mkdirSync(REPORT_DIR, { recursive: true });

async function run() {
  console.log(`Starting load test against ${TARGET_URL} (${CONNECTIONS} connections, ${DURATION}s)...`);

  const result = await autocannon({
    url: TARGET_URL,
    connections: CONNECTIONS,
    duration: DURATION,
  });

  const summary = {
    timestamp: new Date().toISOString(),
    url: TARGET_URL,
    connections: CONNECTIONS,
    durationSeconds: DURATION,
    requestsTotal: result.requests.total,
    requestsPerSecAvg: result.requests.average,
    latencyMsAvg: result.latency.average,
    latencyMsP99: result.latency.p99,
    errors: result.errors,
    timeouts: result.timeouts,
    non2xx: result.non2xx,
  };

  fs.writeFileSync(path.join(REPORT_DIR, 'load-report.json'), JSON.stringify(summary, null, 2));

  const md = [
    '# FIR Clarity Load Test Report',
    `- **Target URL**: ${summary.url}`,
    `- **Concurrency**: ${summary.connections} connections`,
    `- **Duration**: ${summary.durationSeconds}s`,
    `- **Total Requests**: ${summary.requestsTotal}`,
    `- **Requests/sec (avg)**: ${summary.requestsPerSecAvg}`,
    `- **Latency (avg)**: ${summary.latencyMsAvg} ms`,
    `- **Latency (p99)**: ${summary.latencyMsP99} ms`,
    `- **Errors / Timeouts / Non-2xx**: ${summary.errors} / ${summary.timeouts} / ${summary.non2xx}`,
  ].join('\n');

  fs.writeFileSync(path.join(REPORT_DIR, 'load-report.md'), md);
  console.log(md);
}

run().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});
