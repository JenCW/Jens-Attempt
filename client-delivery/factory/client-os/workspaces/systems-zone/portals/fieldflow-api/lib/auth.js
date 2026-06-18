import { query } from "../db/client.js";

/**
 * Token validation: instead of verifying the JWT signature with a shared
 * secret, we ask Netlify Identity to validate it for us by hitting the
 * site's /.netlify/identity/user endpoint. Returns the Netlify user record
 * or throws.
 *
 * Why this path: Netlify doesn't cleanly expose the JWT secret via API.
 * Using the /user endpoint as an oracle is the officially-supported way
 * to validate an Identity token from an external backend.
 *
 * Performance: each auth call makes one outbound HTTP request. We cache
 * positive results for 60 seconds keyed by a sha256 of the token so
 * repeat requests from the same logged-in user don't slam Netlify.
 */

import { createHash } from "node:crypto";

const IDENTITY_BASE = (() => {
  const url = (process.env.PUBLIC_APP_URL || "https://fieldflow-app.netlify.app").replace(/\/$/, "");
  return `${url}/.netlify/identity`;
})();

const cache = new Map(); // tokenHash → { user, expiresAt }
const CACHE_TTL_MS = 60 * 1000;

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function validateWithNetlify(token) {
  const key = hashToken(token);
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > now) return cached.user;

  const res = await fetch(`${IDENTITY_BASE}/user`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = new Error(`Netlify Identity rejected token (${res.status})${body ? `: ${body.slice(0, 200)}` : ""}`);
    err.status = 401;
    throw err;
  }
  const user = await res.json();
  cache.set(key, { user, expiresAt: now + CACHE_TTL_MS });
  // Keep cache small — drop any expired entries opportunistically
  if (cache.size > 500) {
    for (const [k, v] of cache) if (v.expiresAt <= now) cache.delete(k);
  }
  return user;
}

async function extractUserFromRequest(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    throw Object.assign(new Error("Missing bearer token"), { status: 401 });
  }
  const token = header.slice(7);
  return validateWithNetlify(token);
}

/**
 * Middleware for super/admin/pm users. Looks the caller up in `users` by email.
 * Attaches req.user = { id, email, name, role, builder_id }.
 */
export async function authenticateStaff(req, res, next) {
  try {
    const netlifyUser = await extractUserFromRequest(req);
    const email = netlifyUser.email;
    if (!email) return res.status(403).json({ error: "No email in Netlify user" });

    const { rows } = await query(
      `SELECT id, email, name, role, builder_id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email]
    );
    if (rows.length === 0) {
      return res.status(403).json({ error: "User not authorized" });
    }
    req.user = rows[0];
    next();
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

/**
 * Middleware for homeowner access. Token valid + email on project's invite allowlist.
 */
export async function authenticateHomeowner(req, res, next) {
  try {
    const netlifyUser = await extractUserFromRequest(req);
    const email = netlifyUser.email;
    if (!email) return res.status(403).json({ error: "No email in Netlify user" });

    const projectId = req.params.projectId || req.query.projectId;
    if (!projectId) {
      return res.status(400).json({ error: "Missing projectId" });
    }

    const { rows } = await query(
      `SELECT 1 FROM homeowner_invites
         WHERE project_id = $1 AND LOWER(email) = LOWER($2)
         LIMIT 1`,
      [projectId, email]
    );
    if (rows.length === 0) {
      return res.status(403).json({ error: "Homeowner not invited to this project" });
    }

    req.homeowner = { email, projectId };
    next();
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

/**
 * Allow staff OR homeowner on the same endpoint when project scope applies.
 * Not used in v1.
 */
export async function authenticateAny(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header) return res.status(401).json({ error: "Missing bearer token" });
  return authenticateStaff(req, res, (err) => {
    if (!err && req.user) return next();
    return authenticateHomeowner(req, res, next);
  });
}
