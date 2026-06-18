const DISPATCH_WEBHOOK = process.env.FIELDFLOW_N8N_WEBHOOK_URL_DISPATCH || "";

/**
 * Fire the n8n fanout webhook. Retries twice on transient failures.
 * Returns { ok: true } on success, or throws after all attempts fail.
 */
export async function fireDispatchWebhook(payload) {
  if (!DISPATCH_WEBHOOK) {
    throw new Error("FIELDFLOW_N8N_WEBHOOK_URL_DISPATCH not configured");
  }

  const maxAttempts = 3;
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(DISPATCH_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`n8n webhook failed (${res.status}): ${text}`);
      }
      return { ok: true, attempts: attempt };
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500 * attempt));
      }
    }
  }
  throw lastErr;
}
