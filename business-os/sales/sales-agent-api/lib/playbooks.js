import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const SERVICE_ROOT = path.resolve(__dirname, '..');
const MAX_CHARS = Number(process.env.SALES_PLAYBOOK_MAX_CHARS || 6000);

function resolvePlaybookPath(rawPath, fallbackPath) {
  if (!rawPath) return fallbackPath;
  return path.isAbsolute(rawPath) ? rawPath : path.join(REPO_ROOT, rawPath);
}

async function loadPlaybookText(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return raw.replace(/\r\n/g, '\n').trim().slice(0, Math.max(500, MAX_CHARS));
  } catch {
    return '';
  }
}

export async function loadSalesPlaybooks() {
  const localEmailPath = path.join(SERVICE_ROOT, 'source-material/cold-email-process.md');
  const localLinkedinPath = path.join(SERVICE_ROOT, 'source-material/linkedin-outreach-process.md');

  const emailPath = resolvePlaybookPath(
    process.env.SALES_COLD_EMAIL_PLAYBOOK_PATH,
    localEmailPath
  );
  const linkedinPath = resolvePlaybookPath(
    process.env.SALES_LINKEDIN_PLAYBOOK_PATH,
    localLinkedinPath
  );

  let [email, linkedin] = await Promise.all([
    loadPlaybookText(emailPath),
    loadPlaybookText(linkedinPath),
  ]);

  if (!email) {
    email = await loadPlaybookText(path.join(REPO_ROOT, 'business-os/sales/cold-email-process.md'));
  }
  if (!linkedin) {
    linkedin = await loadPlaybookText(path.join(REPO_ROOT, 'business-os/sales/linkedin-outreach-process.md'));
  }

  return { email, linkedin };
}
