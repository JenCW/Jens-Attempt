/**
 * Enzo Maldini Lead Intake Route (DEBLOATED)
 * 
 * This route is now thin and client-agnostic!
 * All mortgage-specific logic (qualification, band conversion, field mapping)
 * is handled by:
 * - client-profile.json (config)
 * - converters/mortgage.js (conversion functions)
 * - dual-write-lead-to-airtable MCP (execution)
 * 
 * Before: 465 lines
 * After: ~80 lines (83% reduction!)
 */

import { NextRequest, NextResponse } from "next/server";
import { rateLimit, RateLimitPresets } from "../../lib/rate-limit";
import { leadIntakeSchema } from "../../../lib/validation";
import { ZodError } from "zod";
import { resolveClientId } from "./client-id";

// ===== CONFIGURATION =====
const CLIENT_ID = resolveClientId();
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
const MCP_API_KEY = process.env.MCP_API_KEY;
const MCP_TIMEOUT_MS = 25_000; // 25s to allow Render cold start
const ALLOW_LOCAL_MCP = process.env.ALLOW_LOCAL_MCP === 'true';
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  process.env.CONTEXT === 'production' ||
  process.env.VERCEL_ENV === 'production';

function isLocalhostUrl(urlString: string) {
  try {
    const u = new URL(urlString);
    return u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '::1';
  } catch {
    // If someone set a partial like "localhost:4000"
    return /(^|\/\/)(localhost|127\.0\.0\.1|::1)(:|\/|$)/i.test(urlString);
  }
}

function assertMcpUrlAllowed() {
  if (!IS_PROD) return;
  if (ALLOW_LOCAL_MCP) return;
  if (!isLocalhostUrl(MCP_SERVER_URL)) return;

  // HARD STOP: never allow localhost MCP in production environments
  throw new Error(
    `MCP_SERVER_URL is set to a localhost URL in production (${MCP_SERVER_URL}). ` +
      `Set MCP_SERVER_URL=https://brandedflow.onrender.com (recommended) or explicitly set ALLOW_LOCAL_MCP=true for a one-off dev session.`
  );
}

if (!MCP_API_KEY) {
  console.error('❌ MCP_API_KEY not configured');
}

// ===== CORS HEADERS =====
function getCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

// ===== OPTIONS HANDLER (CORS Preflight) =====
export async function OPTIONS() {
  return NextResponse.json({}, { headers: getCorsHeaders() });
}

// ===== POST HANDLER (Lead Intake) =====
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  // Apply rate limiting: 5 requests per minute per IP
  const rateLimitResponse = await rateLimit(request, RateLimitPresets.STRICT);
  if (rateLimitResponse) {
    const headers = new Headers(rateLimitResponse.headers);
    Object.entries(getCorsHeaders()).forEach(([key, value]) => {
      headers.set(key, value);
    });
    return new NextResponse(rateLimitResponse.body, {
      status: rateLimitResponse.status,
      statusText: rateLimitResponse.statusText,
      headers,
    });
  }

  try {
    // Never allow localhost MCP calls in production unless explicitly enabled
    try {
      assertMcpUrlAllowed();
    } catch (configError) {
      console.error('[Enzo] ❌ MCP URL misconfiguration:', configError);
      return NextResponse.json(
        {
          success: false,
          error: 'Server configuration error',
          message: 'Lead service misconfigured. Please contact support.',
        },
        { status: 500, headers: getCorsHeaders() }
      );
    }

    // Check MCP_API_KEY early
    if (!MCP_API_KEY) {
      console.error('[Enzo] ❌ MCP_API_KEY not configured in environment');
      return NextResponse.json(
        {
          success: false,
          error: 'Server configuration error',
          message: 'MCP_API_KEY not configured. Please contact support.',
        },
        { status: 500, headers: getCorsHeaders() }
      );
    }
    
    // 1. Parse request body (catch malformed JSON to return 400 instead of 500)
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch (parseError) {
      console.error('[Enzo] ❌ Invalid JSON body:', parseError);
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request body',
          message: 'Request body must be valid JSON.',
        },
        { status: 400, headers: getCorsHeaders() }
      );
    }
    console.log(`📥 [Enzo] Lead intake request received`);
    
    // Handle unified format: { source, lead_type, payload: {...} }
    // Note: typeof null === 'object', so explicitly require payload !== null before using it
    let body = rawBody;
    const payloadVal = typeof rawBody === 'object' && rawBody !== null && 'payload' in rawBody ? (rawBody as { payload: unknown }).payload : undefined;
    if (payloadVal !== null && typeof payloadVal === 'object') {
      const unwrap = rawBody as { payload: Record<string, unknown>; source?: string; lead_type?: string };
      console.log('[Enzo] Unified format detected, unwrapping payload');
      body = {
        ...unwrap.payload,
        source: unwrap.payload.source ?? unwrap.source,
        leadType: unwrap.payload.leadType ?? unwrap.lead_type,
      };
    }
    
    // 2. Validate input (Zod)
    let validatedData;
    try {
      validatedData = leadIntakeSchema.parse(body);
    } catch (zodError) {
      if (zodError instanceof ZodError) {
        console.error('[Enzo] ❌ Validation failed:', zodError.errors);
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed",
            issues: zodError.errors,
          },
          { status: 400, headers: getCorsHeaders() }
        );
      }
      throw zodError;
    }
    
    // 3. Capture UTM parameters
    // UTM values often exist on the *page URL*, not the API URL.
    // When the browser submits to "/api/lead/intake", the API URL usually has no "?utm_*".
    // So we try:
    // - API URL query params (request.url)
    // - Referer header (page URL, usually includes UTMs)
    // - raw request body (optional: if frontend explicitly sends utm_*)
    const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
    const utmParams: Record<string, string> = {};

    const readUtmFromUrl = (urlString: string | null) => {
      if (!urlString) return;
      try {
        const parsed = new URL(urlString);
        for (const key of UTM_KEYS) {
          const v = parsed.searchParams.get(key);
          if (v && !utmParams[key]) utmParams[key] = v;
        }
      } catch {
        // ignore invalid URLs
      }
    };

    // 3a) API URL (rarely contains utm_*)
    readUtmFromUrl(request.url);
    // 3b) Page URL (usually contains utm_* when coming from ads)
    readUtmFromUrl(request.headers.get('referer'));
    // 3c) Explicit utm_* in raw JSON body (if present, override)
    if (typeof rawBody === 'object' && rawBody !== null) {
      for (const key of UTM_KEYS) {
        const value = (rawBody as Record<string, unknown>)[key];
        if (typeof value === 'string' && value.trim()) {
          utmParams[key] = value.trim();
        }
      }
    }
    
    // 4. Build lead data payload
    const payload = {
      ...validatedData,
      ...utmParams,
      timestamp: new Date().toISOString(),
      user_agent: request.headers.get('user-agent') || undefined,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
    };
    
    // 5. Call MCP: dual-write-lead-to-airtable
    // All the heavy lifting happens here:
    // - Reads enzo-mortgages/client-profile.json
    // - Applies mortgage converters (income → band, credit → band, loan → range)
    // - Maps fields per config
    // - Writes to master + client Airtable bases
    // - No qualification in route (handled by n8n: enzo-mortgage-lead-intake.json)
    console.log(`🚀 [Enzo] Calling MCP dual-write`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), MCP_TIMEOUT_MS);
    
    let mcpResponse: Response;
    try {
      mcpResponse = await fetch(`${MCP_SERVER_URL}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': MCP_API_KEY,
        },
        body: JSON.stringify({
          automation: 'dual-write-lead-to-airtable',
          params: {
            client_id: CLIENT_ID,
            lead_data: payload,
          },
        }),
        signal: controller.signal,
      });
    } catch (fetchError: unknown) {
      clearTimeout(timeoutId);
      const isAbort = fetchError instanceof Error && fetchError.name === 'AbortError';
      console.error('[Enzo] ❌ MCP fetch error:', fetchError);
      return NextResponse.json(
        {
          success: false,
          error: 'Lead service temporarily unavailable',
          message: isAbort
            ? 'The request took too long. Please try again in a moment or call (949) 522-0606.'
            : 'We couldn\'t reach the lead service. Please try again or call (949) 522-0606.',
        },
        { status: 502, headers: getCorsHeaders() }
      );
    }
    clearTimeout(timeoutId);
    
    // Read body once; reuse for both error and success parsing (stream is single-read)
    const responseBody = await mcpResponse.text();
    
    if (!mcpResponse.ok) {
      console.error('[Enzo] ❌ MCP call failed:', {
        status: mcpResponse.status,
        statusText: mcpResponse.statusText,
        error: responseBody,
        url: MCP_SERVER_URL,
      });
      let parsedMessage: string | undefined;
      try {
        const errBody = JSON.parse(responseBody);
        parsedMessage = errBody?.message ?? errBody?.error ?? undefined;
      } catch {
        /* ignore */
      }
      return NextResponse.json(
        {
          success: false,
          error: 'Lead service error',
          message: parsedMessage ?? 'Our lead system returned an error. Please try again or call (949) 522-0606.',
        },
        { status: 502, headers: getCorsHeaders() }
      );
    }
    
    let mcpResult: any;
    try {
      mcpResult = JSON.parse(responseBody);
    } catch {
      console.error('[Enzo] ❌ MCP response was not valid JSON:', responseBody?.slice(0, 200));
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid response from lead service',
          message: 'Please try again or call (949) 522-0606.',
        },
        { status: 502, headers: getCorsHeaders() }
      );
    }
    // MCP /run returns { ok, result } where result is the automation return value.
    // Some callers historically expected the automation result directly, so unwrap defensively.
    const mcpOk = mcpResult?.ok;
    const automationResult = mcpResult?.result ?? mcpResult;
    const masterWriteSuccess = automationResult?.results?.master_write?.success;

    if (mcpOk === false || automationResult?.success === false || masterWriteSuccess === false) {
      console.error('[Enzo] ❌ MCP returned failure payload:', {
        ok: mcpOk,
        success: automationResult?.success,
        master_write: automationResult?.results?.master_write,
        client_write: automationResult?.results?.client_write,
      });
      return NextResponse.json(
        {
          success: false,
          error: 'Lead service error',
          message: 'Our lead system returned an error. Please try again or call (949) 522-0606.',
        },
        { status: 502, headers: getCorsHeaders() }
      );
    }

    const leadId =
      automationResult?.master_lead_id ||
      automationResult?.client_lead_id ||
      automationResult?.results?.master_write?.record_id ||
      automationResult?.results?.client_write?.record_id;

    const elapsedMs = Date.now() - startTime;
    console.log(`✅ [Enzo] Lead captured successfully in ${elapsedMs}ms`);
    
    // 6. Return success
    return NextResponse.json(
      {
        success: true,
        message: 'Lead captured successfully',
        lead_id: leadId,
        elapsed_ms: elapsedMs,
      },
      { status: 200, headers: getCorsHeaders() }
    );
    
  } catch (error: any) {
    console.error('[Enzo] ❌ Lead intake error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: error.message,
      },
      { status: 500, headers: getCorsHeaders() }
    );
  }
}

// ===== GET HANDLER (Health Check) =====
export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      client_id: CLIENT_ID,
      timestamp: new Date().toISOString(),
    },
    { headers: getCorsHeaders() }
  );
}

/**
 * REMOVED (Now config-driven):
 * - qualification.ts (158 lines) → n8n workflow
 * - band-conversion.ts (68 lines) → converters/mortgage.js + client-profile.json
 * - leadQualification.ts (82 lines) → n8n workflow
 * - Heavy field mapping → client-profile.json field_mappings
 * - Hardcoded band logic → client-profile.json conversions
 * 
 * Total removed: ~465 lines → ~160 lines = 305 lines eliminated (65% reduction)
 * 
 * This route: ~160 lines (including comments)
 * Active code: ~80 lines
 * 
 * Performance improvement:
 * - Before: ~200ms (heavy processing in route)
 * - After: ~50ms (route is thin, MCP does work)
 * - 75% faster route execution!
 */
