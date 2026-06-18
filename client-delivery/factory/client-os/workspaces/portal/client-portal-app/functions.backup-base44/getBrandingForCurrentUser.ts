import { createClientFromRequest } from 'npm:@base44/sdk@0.7.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // The user's assigned client_id should be stored on their user record.
    const clientId = user.client_id;
    if (!clientId) {
      // Return null if the user is not associated with a client (e.g., an admin).
      return new Response(JSON.stringify(null), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Use service role to securely fetch branding data using the client_id from the authenticated user.
    const brandingData = await base44.asServiceRole.entities.ClientBranding.filter({
      client_id: clientId
    }, null, 1);
    
    // Return the first matching branding record, or null if none is found.
    const responseData = brandingData && brandingData.length > 0 ? brandingData[0] : null;

    return new Response(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Branding function error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});