import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    // Parse the incoming lead data
    const leadData = await req.json();
    
    // Validate required fields
    if (!leadData.client_id || !leadData.email) {
      return Response.json(
        { error: 'client_id and email are required' },
        { status: 400 }
      );
    }

    // Initialize Base44 client with service role (no user auth needed for webhooks)
    const base44 = createClientFromRequest(req);
    
    // Create the lead record
    const lead = await base44.asServiceRole.entities.Lead.create({
      client_id: leadData.client_id,
      name: leadData.name || '',
      email: leadData.email,
      phone: leadData.phone || '',
      message: leadData.message || '',
      source: leadData.source || 'website_form',
      lead_score: 50,
      status: 'new'
    });

    // Return success response
    return Response.json({
      success: true,
      lead_id: lead.id,
      message: 'Lead captured successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('Error capturing lead:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});