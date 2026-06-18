import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    // This function receives content back from Make.com
    const { 
      content_request_id, 
      generated_content, 
      make_workflow_id 
    } = await req.json();

    // Use service role since this is called by Make.com, not a user
    const base44 = createClientFromRequest(req);
    
    // Update the content request with generated content
    await base44.asServiceRole.entities.ContentRequest.update(content_request_id, {
      generated_content: generated_content,
      status: 'review',
      make_workflow_id: make_workflow_id
    });

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Content received and ready for review'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Receive content error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});