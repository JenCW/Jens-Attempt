const fs = require('fs');
const path = require('path');

function createReport(agent, overrides = {}) {
  return {
    agent,
    updatedAt: new Date().toISOString(),
    ok: true,
    summary: {},
    signal: '',
    severity: 'ok',
    doThisToday: [],
    ...overrides,
  };
}

function getMissingEnv(required) {
  return required.filter((name) => !process.env[name] || String(process.env[name]).trim() === '');
}

function applyMissingEnv(report, missing, dept = 'Operations') {
  if (!missing.length) return;
  report.ok = false;
  report.severity = 'error';
  report.signal = `Missing required env: ${missing.join(', ')}`;
  if (Array.isArray(report.doThisToday)) {
    report.doThisToday.push({
      severity: 'error',
      text: `Set required env in Render group: ${missing.join(', ')}`,
      dept,
    });
  }
}

function writeStatus(outputPath, report, label) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
  if (label) {
    console.log(`[${label}] Status written.`);
  }
}

module.exports = {
  createReport,
  getMissingEnv,
  applyMissingEnv,
  writeStatus,
};
