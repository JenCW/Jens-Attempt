import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const clientId = Deno.env.get("QUICKBOOKS_CLIENT_ID");
    const clientSecret = Deno.env.get("QUICKBOOKS_CLIENT_SECRET");
    
    if (!clientId || !clientSecret) {
      return new Response(JSON.stringify({ error: "QuickBooks credentials not configured" }), { status: 500 });
    }

    // For demo purposes, return sample invoice data
    // In production, this would make actual QuickBooks API calls
    const sampleInvoices = [
      {
        id: "INV-001",
        number: "2024-001", 
        amount: 5000.00,
        status: "Paid",
        date: "2024-01-15",
        dueDate: "2024-02-15",
        description: "Website Design & Development"
      },
      {
        id: "INV-002", 
        number: "2024-002",
        amount: 2500.00,
        status: "Outstanding",
        date: "2024-02-01",
        dueDate: "2024-03-01", 
        description: "Marketing Automation Setup"
      }
    ];

    return new Response(JSON.stringify({ invoices: sampleInvoices }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});