/**
 * AQ Remodeling: Lead Intake Netlify Function (DEBLOATED)
 * 
 * Now using config-driven approach!
 * Field mappings come from client-profile.json, not hardcoded here.
 * 
 * Before: 150 lines with hardcoded field mapping
 * After: ~70 lines (thin pattern)
 */

const CLIENT_ID = 'aq-remodeling';
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
const MCP_API_KEY = process.env.MCP_API_KEY;
const ALLOW_LOCAL_MCP = process.env.ALLOW_LOCAL_MCP === 'true';

function isLocalhostUrl(urlString) {
  try {
    const u = new URL(urlString);
    return u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '::1';
  } catch {
    return /(^|\/\/)(localhost|127\.0\.0\.1|::1)(:|\/|$)/i.test(String(urlString || ''));
  }
}

function isProductionRuntime() {
  // Netlify: CONTEXT === production on production deploys
  return process.env.CONTEXT === 'production' || process.env.NODE_ENV === 'production';
}

function assertMcpUrlAllowed() {
  if (!isProductionRuntime()) return;
  if (ALLOW_LOCAL_MCP) return;
  if (!isLocalhostUrl(MCP_SERVER_URL)) return;
  throw new Error(
    `MCP_SERVER_URL is set to a localhost URL in production (${MCP_SERVER_URL}). ` +
      `Set MCP_SERVER_URL=https://brandedflow.onrender.com or explicitly set ALLOW_LOCAL_MCP=true for a one-off dev session.`
  );
}

exports.handler = async (event, context) => {
  const startTime = Date.now();
  
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: 'Method not allowed' })
    };
  }

  try {
    try {
      assertMcpUrlAllowed();
    } catch (configError) {
      console.error('[AQ] ❌ MCP URL misconfiguration:', configError);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Server configuration error' }),
      };
    }

    // 1. Parse request body
    const body = JSON.parse(event.body);
    console.log(`📥 [AQ] Lead intake request received`);
    
    // Handle unified format: { source, lead_type, payload: {...} }
    let leadPayload = body;
    if (body.payload && typeof body.payload === 'object') {
      console.log('[AQ] Unified format detected, unwrapping payload');
      leadPayload = {
        ...body.payload,
        source: body.payload.source || body.source,
        leadType: body.payload.leadType || body.lead_type,
      };
    }

    // 2. Basic validation (email required)
    if (!leadPayload.email && !leadPayload.Email) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Email is required' })
      };
    }

    // 3. Call MCP: dual-write-lead-to-airtable
    // All field mapping, conversion, and dual-write happens in MCP
    // based on aq-remodeling/client-profile.json configuration
    console.log(`🚀 [AQ] Calling MCP dual-write`);
    
    if (!MCP_API_KEY) {
      console.error('[AQ] ❌ MCP_API_KEY not configured');
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Server configuration error' })
      };
    }

    const mcpResponse = await fetch(`${MCP_SERVER_URL}/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': MCP_API_KEY,
      },
      body: JSON.stringify({
        automation: 'dual-write-lead-to-airtable',
        params: {
          client_id: CLIENT_ID,
          lead_data: leadPayload,
        },
      }),
    });

    if (!mcpResponse.ok) {
      const errorText = await mcpResponse.text();
      console.error('[AQ] ❌ MCP call failed:', errorText);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Failed to save lead' })
      };
    }

    const mcpResult = await mcpResponse.json();
    const elapsedMs = Date.now() - startTime;
    console.log(`✅ [AQ] Lead captured successfully in ${elapsedMs}ms`);

    // 4. Return success
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        lead_id: mcpResult.master_lead_id || mcpResult.client_lead_id,
        elapsed_ms: elapsedMs,
      })
    };

  } catch (error) {
    console.error('[AQ] ❌ Lead intake error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Server error',
        message: error.message
      })
    };
  }
};

/**
 * REMOVED (Now config-driven):
 * - Hardcoded field mapping (lines 81-94) → client-profile.json field_mappings
 * - Manual field extraction logic → MCP handles it
 * 
 * Total removed: ~50 lines
 * 
 * This function: ~120 lines (including comments)
 * Active code: ~70 lines
 * 
 * Performance improvement:
 * - Before: Manual field mapping in function
 * - After: MCP does all work with config
 * - Faster, cleaner, more maintainable!
 */
