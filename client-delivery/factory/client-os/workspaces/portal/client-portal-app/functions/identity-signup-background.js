/**
 * Netlify Identity: signup (background).
 * When a user signs up and confirms email, sync their info to the Portal Users
 * table in Airtable (master base) via the MCP server.
 *
 * Required env vars (in Netlify site settings):
 *   MCP_SERVER_URL - e.g. https://brandedflow.onrender.com
 *   MCP_API_KEYS  - API key for /run
 */

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "https://brandedflow.onrender.com";
const MCP_API_KEYS = process.env.MCP_API_KEYS || "";

async function callMCP(automation, params) {
  const key = MCP_API_KEYS.split(",").map((k) => k.trim()).filter(Boolean)[0];
  if (!key) {
    console.error("identity-signup-background: MCP_API_KEYS not set");
    return { ok: false, error: "MCP_API_KEYS not configured" };
  }
  const res = await fetch(`${MCP_SERVER_URL.replace(/\/$/, "")}/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key": key },
    body: JSON.stringify({ automation, params }),
  });
  return res.json();
}

export async function handler(event) {
  let body;
  try {
    body = typeof event.body === "string" ? JSON.parse(event.body) : event.body || {};
  } catch (e) {
    console.error("identity-signup-background: invalid body", e);
    return { statusCode: 202 };
  }

  const { event: eventName, user } = body;
  if (eventName !== "signup" || !user) {
    return { statusCode: 202 };
  }

  const email = user.email;
  const name = user.user_metadata?.full_name || user.user_metadata?.name || (email ? email.split("@")[0] : "Portal User");
  const clientId = user.app_metadata?.client_id || user.user_metadata?.client_id || null;

  try {
    const result = await callMCP("upsert-portal-user", {
      email,
      name,
      client_id: clientId || undefined,
      role: "client",
      is_active: true,
    });

    if (result.ok && result.result?.success) {
      console.log("identity-signup-background: synced portal user", email, result.result.action);
    } else {
      console.warn("identity-signup-background: upsert result", result);
    }
  } catch (err) {
    console.error("identity-signup-background: error", err);
  }

  return { statusCode: 202 };
}
