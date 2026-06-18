import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const SERVICE_ROOT = path.resolve(__dirname, '..');
const DEFAULT_MAX_CHARS = Number(process.env.MARKETING_PLAYBOOK_MAX_CHARS || 8000);

const PLAYBOOKS = [
  {
    key: 'department',
    label: 'Marketing department setup',
    file: 'setup-marketing-team.md',
  },
  {
    key: 'skills',
    label: 'Marketing workflow and skills',
    file: 'marketing-and-skills.md',
  },
];

async function safeRead(filePath) {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch {
    return '';
  }
}

function clamp(text, maxChars) {
  if (!text) return '';
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}\n...[truncated]`;
}

function resolvePlaybookPath(rawPath, fallbackPath) {
  if (!rawPath) return fallbackPath;
  return path.isAbsolute(rawPath) ? rawPath : path.join(REPO_ROOT, rawPath);
}

export async function loadMarketingPlaybooks(options = {}) {
  const maxChars = Number(options.maxChars || DEFAULT_MAX_CHARS);
  const localSourceDir = path.join(SERVICE_ROOT, 'source-material');
  const envOrOptionSourceDir = options.sourceDir || process.env.MARKETING_SOURCE_MATERIAL_DIR || '';
  const sourceDir = resolvePlaybookPath(envOrOptionSourceDir, localSourceDir);

  const fallbackSourceDir = path.join(REPO_ROOT, 'business-os/marketing/source-material');

  const entries = await Promise.all(
    PLAYBOOKS.map(async ({ key, label, file }) => {
      let body = await safeRead(path.join(sourceDir, file));
      if (!body) {
        body = await safeRead(path.join(fallbackSourceDir, file));
      }
      return { key, label, file, body: clamp(body.trim(), maxChars) };
    })
  );

  return entries.filter((entry) => entry.body);
}

export async function buildMarketingPlaybookContext(options = {}) {
  const playbooks = await loadMarketingPlaybooks(options);
  if (!playbooks.length) return '';

  return playbooks
    .map((entry) => `## ${entry.label}\n${entry.body}`)
    .join('\n\n')
    .trim();
}
