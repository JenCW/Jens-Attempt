import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get form data
    const { name, email, phone, message } = await req.json();
    
    // Unified lead intake endpoint
    const mcpServerUrl = Deno.env.get('MCP_SERVER_URL') || 'https://brandedflow.onrender.com';
    const mcpApiKey = Deno.env.get('MCP_API_KEY');
    const clientId = Deno.env.get('CLIENT_ID') || 'brandedflow-portal';

    if (!mcpApiKey) {
      throw new Error('MCP_API_KEY not configured');
    }

    // Split name into first/last
    const nameParts = (name || '').trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const mcpResponse = await fetch(`${mcpServerUrl}/run`, {
      method: 'POST',
      headers: {
        'X-API-Key': mcpApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        automation: 'dual-write-lead-to-airtable',
        params: {
          client_id: clientId,
          lead_data: {
            Email: email,
            'First Name': firstName,
            'Last Name': lastName,
            Phone: phone,
            Message: message,
            Source: 'contact_form',
            'Lead Type': 'inquiry',
            Status: 'New',
          },
        },
        dryRun: false,
      })
    });

    if (!mcpResponse.ok) {
      const errorData = await mcpResponse.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`MCP error: ${JSON.stringify(errorData)}`);
    }

    const result = await mcpResponse.json();
    if (!result.ok) {
      throw new Error(result.error || 'MCP automation failed');
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Form submitted successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});