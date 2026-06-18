export function resolveClientId() {
  const raw = process.env.CLIENT_ID;
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  return trimmed || 'enzo-mortgages';
}

