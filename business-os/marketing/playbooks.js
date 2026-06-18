const fs = require('fs');
const path = require('path');

const SOURCE_DIR = path.join(__dirname, 'source-material');
const DEFAULT_MAX_CHARS = Number(process.env.MARKETING_PLAYBOOK_MAX_CHARS || 8000);

const FILES = [
  { label: 'Marketing department setup', file: 'setup-marketing-team.md' },
  { label: 'Marketing workflow and skills', file: 'marketing-and-skills.md' },
];

function safeRead(fp) {
  try {
    return fs.readFileSync(fp, 'utf-8');
  } catch {
    return '';
  }
}

function clamp(text, maxChars) {
  if (!text) return '';
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}\n...[truncated]`;
}

function loadMarketingPlaybookContext(options = {}) {
  const maxChars = Number(options.maxChars || DEFAULT_MAX_CHARS);
  const sections = FILES.map(({ label, file }) => {
    const body = clamp(safeRead(path.join(SOURCE_DIR, file)).trim(), maxChars);
    return body ? `## ${label}\n${body}` : '';
  }).filter(Boolean);

  return sections.join('\n\n').trim();
}

module.exports = {
  loadMarketingPlaybookContext,
};
