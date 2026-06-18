import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

import { getQuestionnaireBySlug } from "@/lib/questionnaires/loader";
import type { SubmissionPayload } from "@/lib/questionnaires/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Two-track submit handler:
 *
 *   1. If MCP_API_URL + MCP_API_KEY are configured (production), POSTs to the MCP
 *      `submit-questionnaire-response` automation. That handles the email
 *      notification (and, once Jen approves, Airtable writes).
 *
 *   2. Always also writes a JSON snapshot to disk under
 *      `lib/questionnaires/responses/` as a local backup. In dev (no MCP env),
 *      this is the only persistence. In prod it's a belt-and-suspenders log.
 *
 * Bots get a 200 + dropped silently via the honeypot.
 */

const RESPONSES_DIR = path.join(process.cwd(), "lib", "questionnaires", "responses");

interface MCPCallResult {
  ok: boolean;
  error?: string;
  result?: unknown;
}

async function callMCP(payload: SubmissionPayload, questionnaireTitle: string): Promise<MCPCallResult> {
  const apiUrl = process.env.MCP_API_URL;
  const apiKey = process.env.MCP_API_KEY;
  if (!apiUrl || !apiKey) {
    return { ok: false, error: "MCP not configured (skipped)" };
  }

  try {
    const res = await fetch(`${apiUrl.replace(/\/$/, "")}/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        automation: "submit-questionnaire-response",
        params: {
          slug: payload.slug,
          recipient: payload.recipient,
          answers: payload.answers,
          startedAt: payload.startedAt,
          submittedAt: payload.submittedAt,
          questionnaire_title: questionnaireTitle,
        },
      }),
      // 8s — Resend + Airtable each are typically <2s.
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, error: `MCP returned ${res.status}: ${body.slice(0, 200)}` };
    }
    const data = await res.json();
    return { ok: true, result: data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "MCP call failed" };
  }
}

async function persistLocally(record: object, slug: string): Promise<{ ok: boolean; file?: string; error?: string }> {
  try {
    await fs.mkdir(RESPONSES_DIR, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `${slug}__${stamp}.json`;
    await fs.writeFile(path.join(RESPONSES_DIR, fileName), JSON.stringify(record, null, 2), "utf8");
    return { ok: true, file: fileName };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "fs write failed" };
  }
}

export async function POST(req: Request) {
  let body: SubmissionPayload;
  try {
    body = (await req.json()) as SubmissionPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot — bots fill this, humans never see it.
  if (body.honeypot && body.honeypot.trim() !== "") {
    return NextResponse.json({ success: true, dropped: true });
  }

  if (!body.slug || typeof body.slug !== "string" || !/^[a-z0-9-]+$/.test(body.slug)) {
    return NextResponse.json({ error: "Bad slug" }, { status: 400 });
  }

  const q = await getQuestionnaireBySlug(body.slug);
  if (!q) return NextResponse.json({ error: "Questionnaire not found" }, { status: 404 });

  if (!body.answers || typeof body.answers !== "object") {
    return NextResponse.json({ error: "Missing answers" }, { status: 400 });
  }

  const submittedAt = body.submittedAt ?? new Date().toISOString();

  const record = {
    slug: body.slug,
    recipient: body.recipient ?? q.recipient,
    answers: body.answers,
    startedAt: body.startedAt,
    submittedAt,
    questionnaire_title: q.intro.title,
    received_at: new Date().toISOString(),
  };

  // Always persist locally — survives MCP outages, simplifies dev testing.
  const local = await persistLocally(record, body.slug);

  // Call MCP if configured. Don't block success on it — we have the local backup.
  const mcp = await callMCP({ ...body, submittedAt }, q.intro.title);

  // Surface fail if BOTH paths fail; otherwise success.
  if (!local.ok && !mcp.ok) {
    return NextResponse.json(
      { error: "Could not persist response", details: { local: local.error, mcp: mcp.error } },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    persisted_locally: local.ok,
    notified: mcp.ok,
  });
}
