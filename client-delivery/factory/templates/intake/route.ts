import { NextRequest, NextResponse } from "next/server";

// CORS headers helper
function getCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

// Handle preflight OPTIONS requests
export async function OPTIONS() {
  return NextResponse.json({}, { headers: getCorsHeaders() });
}

/**
 * Unified Lead Intake API
 * 
 * All lead submissions should use this endpoint with the following payload:
 * {
 *   source: string;       // e.g., "contact_form", "lead_magnet", "website"
 *   lead_type: string;    // e.g., "inquiry", "lead_magnet_download", "rate_quote"
 *   payload: {
 *     email: string;      // Required
 *     firstName?: string;
 *     lastName?: string;
 *     name?: string;      // Legacy support, will be split into firstName/lastName
 *     phone?: string;
 *     message?: string;
 *     // ... any other fields
 *   }
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Support both unified format and legacy flat format
    let source: string;
    let leadType: string;
    let payload: Record<string, unknown>;

    if (body.payload && typeof body.payload === "object") {
      // Unified format: { source, lead_type, payload }
      source = body.source || "unknown";
      leadType = body.lead_type || "unknown";
      payload = body.payload;
    } else {
      // Legacy flat format - wrap into unified structure
      source = body.source || "website";
      leadType = body.leadType || body.lead_type || "inquiry";
      payload = body;
    }

    // Extract email (required)
    const email = payload.email as string;
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid email is required" },
        { status: 400, headers: getCorsHeaders() }
      );
    }

    // Extract name fields
    let firstName = payload.firstName as string | undefined;
    let lastName = payload.lastName as string | undefined;
    const name = payload.name as string | undefined;

    // Split name if provided as single field
    if (name && !firstName && !lastName) {
      const nameParts = name.trim().split(/\s+/);
      firstName = nameParts[0] || undefined;
      lastName = nameParts.slice(1).join(" ") || undefined;
    }

    // MCP Server configuration
    const mcpServerUrl = process.env.MCP_SERVER_URL || "https://brandedflow.onrender.com";
    const mcpApiKey = process.env.MCP_API_KEY;
    const allowLocalMcp = process.env.ALLOW_LOCAL_MCP === "true";
    const isProd =
      process.env.NODE_ENV === "production" ||
      process.env.CONTEXT === "production" ||
      process.env.VERCEL_ENV === "production";

    const isLocalhostUrl = (urlString: string) => {
      try {
        const u = new URL(urlString);
        return u.hostname === "localhost" || u.hostname === "127.0.0.1" || u.hostname === "::1";
      } catch {
        return /(^|\/\/)(localhost|127\.0\.0\.1|::1)(:|\/|$)/i.test(urlString);
      }
    };

    if (isProd && !allowLocalMcp && isLocalhostUrl(mcpServerUrl)) {
      console.error("❌ MCP_SERVER_URL is localhost in production:", mcpServerUrl);
      return NextResponse.json(
        { success: false, error: "Server configuration error" },
        { status: 500, headers: getCorsHeaders() }
      );
    }

    // Client ID - from env, payload, or auto-detect
    let clientId = process.env.CLIENT_ID;
    if (!clientId && payload.client_id) {
      clientId = payload.client_id as string;
    }
    if (!clientId) {
      // Auto-detect from path
      const cwd = process.cwd();
      const clientsMatch = cwd.match(/clients[\/\\]([^\/\\]+)[\/\\]04_website/);
      const websitesMatch = cwd.match(/websites[\/\\]([^\/\\]+)/);
      clientId = clientsMatch ? clientsMatch[1] : websitesMatch ? websitesMatch[1] : "unknown-client";
    }

    // Validate MCP server configuration
    if (!mcpApiKey) {
      console.error("MCP Server not configured. Missing MCP_API_KEY.");
      return NextResponse.json(
        { success: false, error: "MCP Server API key not configured" },
        { status: 500, headers: getCorsHeaders() }
      );
    }

    // Get UTM parameters from request or payload
    const url = new URL(request.url);
    const utmSource = url.searchParams.get("utm_source") || (payload.utm_source as string);
    const utmMedium = url.searchParams.get("utm_medium") || (payload.utm_medium as string);
    const utmCampaign = url.searchParams.get("utm_campaign") || (payload.utm_campaign as string);
    const utmContent = url.searchParams.get("utm_content") || (payload.utm_content as string);
    const utmTerm = url.searchParams.get("utm_term") || (payload.utm_term as string);

    // Build lead data for Airtable
    const leadData: Record<string, unknown> = {
      Email: email,
      Status: "New",
      Source: source,
      "Lead Type": leadType,
    };

    if (firstName) leadData["First Name"] = firstName;
    if (lastName) leadData["Last Name"] = lastName;
    if (payload.phone) leadData.Phone = payload.phone;
    if (payload.message) leadData.Message = payload.message;
    if (payload.company) leadData.Company = payload.company;

    // UTM fields
    if (utmSource) leadData["UTM Source"] = utmSource;
    if (utmCampaign) leadData["UTM Campaign"] = utmCampaign;

    // Preserve any additional fields from payload
    const preservedFields = ["magnetName", "timeline", "state", "propertyType", "loanType"];
    for (const field of preservedFields) {
      if (payload[field]) {
        leadData[field] = payload[field];
      }
    }

    // Store raw payload for reference
    leadData["Raw Payload"] = JSON.stringify({ source, lead_type: leadType, payload });

    console.log("📤 Lead intake:", { clientId, email, source, leadType });

    // Call MCP Server's dual-write automation
    try {
      const mcpResponse = await fetch(`${mcpServerUrl}/run`, {
        method: "POST",
        headers: {
          "X-API-Key": mcpApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          automation: "dual-write-lead-to-airtable",
          params: {
            client_id: clientId,
            lead_data: leadData,
          },
          dryRun: false,
        }),
      });

      if (!mcpResponse.ok) {
        const errorData = await mcpResponse.json().catch(() => ({ error: "Unknown MCP error" }));
        throw new Error(`MCP server error: ${JSON.stringify(errorData)}`);
      }

      const mcpResult = await mcpResponse.json();

      if (!mcpResult.ok) {
        throw new Error(`MCP automation failed: ${mcpResult.error || "Unknown error"}`);
      }

      // Extract record IDs
      const automationResult = mcpResult.result;
      const masterRecordId = automationResult?.results?.master_write?.record_id || null;
      const clientRecordId = automationResult?.results?.client_write?.record_id || null;

      return NextResponse.json({
        success: true,
        master_record_id: masterRecordId,
        client_record_id: clientRecordId,
      }, { headers: getCorsHeaders() });

    } catch (error) {
      console.error("MCP server call failed:", error);
      return NextResponse.json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to save lead",
      }, { status: 500, headers: getCorsHeaders() });
    }

  } catch (error) {
    console.error("Lead API error:", error);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500, headers: getCorsHeaders() }
    );
  }
}
