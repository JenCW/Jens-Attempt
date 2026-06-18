import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { content_request_id } = await req.json();
    
    // Get the content request
    const contentRequest = await base44.entities.ContentRequest.filter({ id: content_request_id });
    
    if (!contentRequest || contentRequest.length === 0) {
      return new Response(JSON.stringify({ error: 'Content request not found' }), { status: 404 });
    }

    const request = contentRequest[0];

    // Update status to generating
    await base44.entities.ContentRequest.update(content_request_id, {
      status: 'generating'
    });

    // YOUR MAKE.COM WEBHOOK URL GOES HERE
    const MAKE_WEBHOOK_URL = Deno.env.get("MAKE_WEBHOOK_URL") || "YOUR_MAKE_WEBHOOK_HERE";
    
    // Send to Make.com
    const makeResponse = await fetch(MAKE_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content_request_id: content_request_id,
        client_id: request.client_id,
        content_type: request.content_type,
        topic: request.topic,
        tone: request.tone,
        target_platform: request.target_platform || 'general'
      })
    });

    if (!makeResponse.ok) {
      throw new Error('Make.com webhook failed');
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Content generation triggered',
      content_request_id 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Content generation error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});