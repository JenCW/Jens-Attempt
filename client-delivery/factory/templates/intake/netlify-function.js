/**
 * Netlify Function: Lead Intake
 * Handles POST /api/lead/intake for static sites
 * Forwards to MCP server for dual-write to Airtable
 */

const CLIENT_ID = 'aq-remodeling';
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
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
  return process.env.CONTEXT === 'production' || process.env.NODE_ENV === 'production';
}

exports.handler = async (event, context) => {
  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: 'Method not allowed' })
    };
  }

  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    if (isProductionRuntime() && !ALLOW_LOCAL_MCP && isLocalhostUrl(MCP_SERVER_URL)) {
      console.error('❌ MCP_SERVER_URL is localhost in production:', MCP_SERVER_URL);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Server configuration error' }),
      };
    }

    const body = JSON.parse(event.body);
    
    // Support both unified and legacy format
    let source, leadType, payload;
    
    if (body.payload && typeof body.payload === 'object') {
      source = body.source || 'unknown';
      leadType = body.lead_type || 'unknown';
      payload = body.payload;
    } else {
      source = body.source || 'website';
      leadType = body.leadType || body.lead_type || 'inquiry';
      payload = body;
    }

    // Extract email (required)
    const email = payload.email;
    if (!email) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Email is required' })
      };
    }

    // Split name if provided
    let firstName, lastName;
    if (payload.name) {
      const nameParts = payload.name.trim().split(/\s+/);
      firstName = nameParts[0] || '';
      lastName = nameParts.slice(1).join(' ') || '';
    } else {
      firstName = payload.firstName;
      lastName = payload.lastName;
    }

    // Get MCP API key from environment
    const mcpApiKey = process.env.MCP_API_KEY;
    if (!mcpApiKey) {
      console.error('MCP_API_KEY not configured');
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Server configuration error' })
      };
    }

    // Build lead data
    const leadData = {
      Email: email,
      Status: 'New',
      Source: source,
      'Lead Type': leadType,
    };

    if (firstName) leadData['First Name'] = firstName;
    if (lastName) leadData['Last Name'] = lastName;
    if (payload.phone) leadData.Phone = payload.phone;
    if (payload.message) leadData.Message = payload.message;
    if (payload.projectType) leadData['Project Type'] = payload.projectType;
    if (payload.budget) leadData.Budget = payload.budget;
    if (payload.timeline) leadData.Timeline = payload.timeline;

    console.log('📤 Lead intake:', { clientId: CLIENT_ID, email, source, leadType });

    // Call MCP Server
    const mcpResponse = await fetch(`${MCP_SERVER_URL}/run`, {
      method: 'POST',
      headers: {
        'X-API-Key': mcpApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        automation: 'dual-write-lead-to-airtable',
        params: {
          client_id: CLIENT_ID,
          lead_data: leadData,
        },
        dryRun: false,
      }),
    });

    if (!mcpResponse.ok) {
      const errorData = await mcpResponse.json().catch(() => ({ error: 'Unknown error' }));
      console.error('MCP error:', errorData);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Failed to save lead' })
      };
    }

    const mcpResult = await mcpResponse.json();
    if (!mcpResult.ok) {
      console.error('MCP automation failed:', mcpResult.error);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Failed to save lead' })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true })
    };

  } catch (error) {
    console.error('Lead intake error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: 'Server error' })
    };
  }
};
