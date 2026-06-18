import process from 'node:process';

const required = [
  'MARKETING_CONNECTOR_PUBLISHING_ENABLED',
  'LINKEDIN_ACCESS_TOKEN',
  'FACEBOOK_PAGE_ACCESS_TOKEN',
  'INSTAGRAM_BUSINESS_ACCOUNT_ID',
  'FACEBOOK_PAGE_ID'
];

const missing = required.filter((k) => !String(process.env[k] || '').trim());
const enabled = String(process.env.MARKETING_CONNECTOR_PUBLISHING_ENABLED || '').toLowerCase() === 'true';

const out = {
  ok: missing.length === 0 && enabled,
  enabled,
  missing,
  message:
    missing.length > 0
      ? 'Missing required social connector env vars for live publish.'
      : enabled
        ? 'Live social publish readiness check passed.'
        : 'Set MARKETING_CONNECTOR_PUBLISHING_ENABLED=true to enable live social publishing.'
};

console.log(JSON.stringify(out, null, 2));
if (!out.ok) process.exit(1);
