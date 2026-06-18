/**
 * Auth middleware for bf-context-stream.
 *
 * BF_API_KEYS_JSON format:
 *   { "key1": "admin", "key2": "propose", "key3": "executor", "key4": "read_only" }
 *
 * Role hierarchy (highest to lowest):
 *   admin > executor > propose > read_only
 */

const ROLE_LEVELS = { admin: 4, executor: 3, propose: 2, read_only: 1 };

let keyMap = {};

function loadKeys() {
  const raw = process.env.BF_API_KEYS_JSON;
  if (!raw) {
    console.warn('[auth] BF_API_KEYS_JSON not set — all requests will be rejected');
    return;
  }
  try {
    keyMap = JSON.parse(raw);
    console.log(`[auth] Loaded ${Object.keys(keyMap).length} API key(s)`);
  } catch (e) {
    console.error('[auth] Failed to parse BF_API_KEYS_JSON:', e.message);
  }
}

loadKeys();

/**
 * Returns middleware that requires at least the given role level.
 * Pass multiple roles to allow any of them.
 *
 * Usage: router.get('/path', requireRole('read_only'), handler)
 *        router.post('/path', requireRole('admin', 'propose'), handler)
 */
function requireRole(...allowedRoles) {
  const minLevel = Math.min(...allowedRoles.map(r => ROLE_LEVELS[r] || 0));

  return (req, res, next) => {
    const key = req.headers['x-bf-api-key'];
    if (!key) {
      return res.status(401).json({ ok: false, error: 'Missing x-bf-api-key header' });
    }
    const role = keyMap[key];
    if (!role) {
      return res.status(403).json({ ok: false, error: 'Invalid API key' });
    }
    const level = ROLE_LEVELS[role] || 0;
    if (level < minLevel) {
      return res.status(403).json({ ok: false, error: `Requires one of: ${allowedRoles.join(', ')}. Your role: ${role}` });
    }
    req.bfRole = role;
    next();
  };
}

module.exports = { requireRole };
