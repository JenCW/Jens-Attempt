/**
 * Shared Lead Intake Route (Client-Agnostic)
 * 
 * This is the thin, standardized route that works for ANY client.
 * All client-specific logic (qualification, band conversion, field mapping) 
 * is handled by client-profile.json and the dual-write MCP.
 * 
 * Usage:
 * 1. Copy this file to: client-delivery/{client-slug}/04_website/app/api/lead/intake/route.ts
 * 2. Update CLIENT_ID constant
 * 3. Deploy
 * 
 * That's it! No per-client customization needed.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// ===== CONFIGURATION =====
const CLIENT_ID = process.env.CLIENT_ID || 'your-client-name'; // CHANGE THIS
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
const MCP_API_KEY = process.env.MCP_API_KEY;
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
    return /(^|\/\/)(localhost|127\.0\.0\.1|::1)(:|\/|$)/i.test(urlString);
  }
}

if (!MCP_API_KEY) {
  console.error('❌ MCP_API_KEY not configured');
}

// ===== VALIDATION SCHEMA =====
// Basic schema - adjust required fields per client needs
const LeadSchema = z.object({
  // Core fields (most common)
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  
  // Additional fields (pass-through, validated by client profile config)
  // Any other fields will be accepted and passed to MCP
}).passthrough();

// ===== CORS HEADERS =====
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// ===== OPTIONS HANDLER (CORS Preflight) =====
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// ===== POST HANDLER (Lead Intake) =====
export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    if (IS_PROD && !ALLOW_LOCAL_MCP && isLocalhostUrl(MCP_SERVER_URL)) {
      console.error('❌ MCP_SERVER_URL is localhost in production:', MCP_SERVER_URL);
      return NextResponse.json(
        { success: false, error: 'Server configuration error' },
        { status: 500, headers: corsHeaders }
      );
    }

    // 1. Parse request body
    const body = await req.json();
    console.log(`📥 Lead intake request for client: ${CLIENT_ID}`);
    
    // 2. Basic validation (Zod)
    const validationResult = LeadSchema.safeParse(body);
    
    if (!validationResult.success) {
      console.error('❌ Validation failed:', validationResult.error.issues);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Validation failed', 
          details: validationResult.error.issues 
        },
        { status: 400, headers: corsHeaders }
      );
    }
    
    const leadData = validationResult.data;
    
    // 3. Capture UTM parameters from query string
    const url = new URL(req.url);
    const utmParams: Record<string, string> = {};
    
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(param => {
      const value = url.searchParams.get(param);
      if (value) utmParams[param] = value;
    });
    
    // 4. Build lead data payload
    const payload = {
      ...leadData,
      ...utmParams,
      timestamp: new Date().toISOString(),
      user_agent: req.headers.get('user-agent') || undefined,
      ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || undefined,
    };
    
    // 5. Call MCP: dual-write-lead-to-airtable
    // This handles EVERYTHING: validation, conversion, field mapping, dual-write
    console.log(`🚀 Calling MCP dual-write for client: ${CLIENT_ID}`);
    
    const mcpResponse = await fetch(`${MCP_SERVER_URL}/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MCP_API_KEY}`,
      },
      body: JSON.stringify({
        automation: 'dual-write-lead-to-airtable',
        client_id: CLIENT_ID,
        lead_data: payload,
      }),
    });
    
    if (!mcpResponse.ok) {
      const errorText = await mcpResponse.text();
      console.error('❌ MCP call failed:', errorText);
      throw new Error(`MCP failed: ${mcpResponse.status} ${errorText}`);
    }
    
    const mcpResult = await mcpResponse.json();
    console.log(`✅ Lead captured successfully in ${Date.now() - startTime}ms`);
    
    // 6. Return success
    return NextResponse.json(
      {
        success: true,
        message: 'Lead captured successfully',
        lead_id: mcpResult.master_lead_id || mcpResult.client_lead_id,
      },
      { status: 200, headers: corsHeaders }
    );
    
  } catch (error: any) {
    console.error('❌ Lead intake error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: error.message,
      },
      { status: 500, headers: corsHeaders }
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
    { headers: corsHeaders }
  );
}
