const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(ROOT_DIR, '..');
const WEB_APP_DIR = path.join(REPO_ROOT, 'web-app');
const REPORT_DIR = path.join(ROOT_DIR, 'reports', 'security');

fs.mkdirSync(REPORT_DIR, { recursive: true });

function runNpmAudit(dir, label) {
  if (!fs.existsSync(path.join(dir, 'package.json'))) {
    return { label, skipped: true };
  }
  try {
    const out = execSync('npm audit --json', { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const parsed = JSON.parse(out);
    return { label, metadata: parsed.metadata?.vulnerabilities || {} };
  } catch (err) {
    try {
      const parsed = JSON.parse(err.stdout || '{}');
      return { label, metadata: parsed.metadata?.vulnerabilities || {}, exitCode: err.status };
    } catch {
      return { label, error: err.message };
    }
  }
}

function scanSourceForPatterns(dir) {
  const findings = [];
  const rules = [
    { name: 'dangerouslySetInnerHTML', regex: /dangerouslySetInnerHTML/g },
    { name: 'eval() call', regex: /\beval\s*\(/g },
    { name: 'innerHTML assignment', regex: /\.innerHTML\s*=/g },
    { name: 'Hardcoded private key/token', regex: /(BEGIN\s+PRIVATE\s+KEY|AIza[0-9A-Za-z_-]{35})/g },
  ];

  function walk(current) {
    if (!fs.existsSync(current)) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const rule of rules) {
          if (rule.regex.test(content)) {
            findings.push({ file: path.relative(REPO_ROOT, fullPath), rule: rule.name });
          }
        }
      }
    }
  }

  walk(dir);
  return findings;
}

const webAudit = runNpmAudit(WEB_APP_DIR, 'web-app');
const qaAudit = runNpmAudit(ROOT_DIR, 'qa-tests');
const staticFindings = scanSourceForPatterns(path.join(WEB_APP_DIR, 'src'));

const report = {
  timestamp: new Date().toISOString(),
  npmAudit: [webAudit, qaAudit],
  staticFindings,
};

fs.writeFileSync(path.join(REPORT_DIR, 'security-report.json'), JSON.stringify(report, null, 2));

const md = [
  '# FIR Clarity Vulnerability & Security Scan Report',
  `- **Timestamp**: ${report.timestamp}`,
  '',
  '## 1. Dependency Audit (`npm audit`)',
  ...report.npmAudit.map(
    (a) =>
      `- **${a.label}**: ${
        a.metadata
          ? `critical=${a.metadata.critical || 0}, high=${a.metadata.high || 0}, moderate=${a.metadata.moderate || 0}, low=${a.metadata.low || 0}`
          : a.error || 'skipped'
      }`
  ),
  '',
  '## 2. Static Source Code Security Scan (`web-app/src`)',
  staticFindings.length === 0
    ? '- No dangerous patterns (`dangerouslySetInnerHTML`, `eval`, `innerHTML`, hardcoded keys) detected.'
    : staticFindings.map((f) => `- **${f.rule}** in \`${f.file}\``).join('\n'),
].join('\n');

fs.writeFileSync(path.join(REPORT_DIR, 'security-report.md'), md);
console.log(md);
