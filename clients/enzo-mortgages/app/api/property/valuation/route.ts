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
 * GET handler for browser/popup tests
 * Reads postal_code from query params, returns valuation without lead intake
 * Example: /api/property/valuation?postal_code=90210
 */
export async function GET(request: NextRequest) {
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
  const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || "realty-in-us.p.rapidapi.com";
  const VALUATION_TIMEOUT_MS = parseInt(process.env.VALUATION_TIMEOUT_MS || "8000", 10);
  const VALUATION_ENABLED = process.env.VALUATION_ENABLED !== "false";
  const DISCLAIMER = "Estimated range based on recent nearby sales. Not an appraisal.";

  // Read postal_code from query params
  const { searchParams } = new URL(request.url);
  const postalCode = searchParams.get("postal_code") || searchParams.get("zip") || searchParams.get("zipCode");

  if (!postalCode) {
    // Return ok:true with null valuation (no 4xx error)
    return NextResponse.json(
      {
        ok: true,
        valuation: null,
        disclaimer: DISCLAIMER,
        intake: "skipped_get_request",
        message: "Missing postal_code query parameter",
      },
      { headers: getCorsHeaders() }
    );
  }

  let compsResult: CompsResult = { valuation: null, compsUsed: 0, fallback: false };

  // Fetch valuation if enabled and configured
  if (VALUATION_ENABLED && RAPIDAPI_KEY) {
    compsResult = await fetchCompsAndCalculateRange({
      zipCode: postalCode,
      rapidApiKey: RAPIDAPI_KEY,
      rapidApiHost: RAPIDAPI_HOST,
      timeoutMs: VALUATION_TIMEOUT_MS,
    });
  } else if (!RAPIDAPI_KEY) {
    console.error("[Valuation GET] RAPIDAPI_KEY not configured");
  } else if (!VALUATION_ENABLED) {
    console.log("[Valuation GET] Valuation disabled via VALUATION_ENABLED=false");
  }

  // GET requests don't trigger lead intake (no contact info provided)
  return NextResponse.json(
    {
      ok: true,
      valuation: compsResult.valuation,
      disclaimer: DISCLAIMER,
      intake: "skipped_get_request",
    },
    { headers: getCorsHeaders() }
  );
}

interface ValuationRequest {
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  zipCode?: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface ValuationRange {
  min: number;
  max: number;
  avg: number;
  compsUsed: number;
  method: "comps_range";
}

interface CompsResult {
  valuation: ValuationRange | null;
  compsUsed: number;
  fallback: boolean;
}

/**
 * Property Valuation API - $0 Comps-Based Range
 * 
 * Uses RapidAPI "Realty in US" /properties/v3/list endpoint (Basic tier)
 * to fetch recently sold properties and compute a value range.
 * 
 * NEVER calls paid valuation/estimate endpoints.
 */
export async function POST(request: NextRequest) {
  // Environment variables
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
  // Use Realty in US API - has Basic tier with sold listings
  const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || "realty-in-us.p.rapidapi.com";
  const VALUATION_TIMEOUT_MS = parseInt(process.env.VALUATION_TIMEOUT_MS || "8000", 10);
  const VALUATION_ENABLED = process.env.VALUATION_ENABLED !== "false";

  const DISCLAIMER = "Estimated range based on recent nearby sales. Not an appraisal.";

  // Parse request body
  let body: ValuationRequest;
  try {
    body = await request.json();
  } catch (error) {
    console.error("[Valuation] Failed to parse request body:", error);
    return NextResponse.json(
      { ok: false, error: "Invalid request body" },
      { status: 400, headers: getCorsHeaders() }
    );
  }

  const { address, city, state, zip, zipCode, firstName, lastName, email } = body;
  const finalZip = zip || zipCode;

  // Input validation
  if (!finalZip || !email || !firstName || !lastName) {
    return NextResponse.json(
      { ok: false, error: "Required: zipCode, email, firstName, lastName" },
      { status: 400, headers: getCorsHeaders() }
    );
  }

  let compsResult: CompsResult = { valuation: null, compsUsed: 0, fallback: false };

  // Debug: Log env var status
  console.log("[Valuation] Config check:", {
    hasRapidApiKey: !!RAPIDAPI_KEY,
    rapidApiKeyLength: RAPIDAPI_KEY?.length || 0,
    rapidApiHost: RAPIDAPI_HOST,
    valuationEnabled: VALUATION_ENABLED,
    zipCode: finalZip,
  });

  // === COMPS-BASED VALUATION (free tier, never throws) ===
  if (VALUATION_ENABLED && RAPIDAPI_KEY) {
    console.log("[Valuation] Calling fetchCompsAndCalculateRange...");
    compsResult = await fetchCompsAndCalculateRange({
      zipCode: finalZip,
      city,
      state,
      rapidApiKey: RAPIDAPI_KEY,
      rapidApiHost: RAPIDAPI_HOST,
      timeoutMs: VALUATION_TIMEOUT_MS,
    });
    console.log("[Valuation] fetchCompsAndCalculateRange result:", { 
      hasValuation: !!compsResult.valuation, 
      compsUsed: compsResult.compsUsed 
    });
  } else if (!RAPIDAPI_KEY) {
    console.error("[Valuation] RAPIDAPI_KEY not configured - check Netlify env vars");
  } else if (!VALUATION_ENABLED) {
    console.log("[Valuation] Valuation disabled via VALUATION_ENABLED=false");
  }

  // === LEAD INTAKE (awaited with timeout, surfaced to caller) ===
  type IntakeStatus =
    | "attempted"
    | "skipped_no_data"
    | "skipped_no_base_url"
    | "success"
    | "failed";

  let intakeStatus: IntakeStatus = "attempted";
  let intakeError: string | null = null;
  let masterRecordId: string | null = null;
  let enzoRecordId: string | null = null;

  try {
    // Use env first; fallback to request origin so prod always has a base
    const originFallback = (() => {
      try {
        return new URL(request.url).origin;
      } catch {
        return null;
      }
    })();

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL ||
      process.env.URL ||
      process.env.DEPLOY_PRIME_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) ||
      originFallback;

    if (!baseUrl) {
      console.error("[Valuation] No base URL configured - skipping lead intake");
      intakeStatus = "skipped_no_base_url";
    } else {
      const rangeText = compsResult.valuation
        ? `Estimated range: $${compsResult.valuation.min.toLocaleString()} - $${compsResult.valuation.max.toLocaleString()} (${compsResult.valuation.compsUsed} comps)`
        : "Valuation range unavailable";

      const leadPayload = {
        source: "valuation_form",
        lead_type: "Valuation",
        payload: {
          firstName,
          lastName,
          email,
          address: address
            ? city && state
              ? `${address}, ${city}, ${state} ${finalZip}`
              : `${address}, ${finalZip}`
            : `Zip: ${finalZip}`,
          leadType: "Quick Lead", // Valid Enzo Airtable option
          source: "Website", // Using "Website" for Airtable compatibility
          timeline: "exploring",
          message: `Home Valuation Tool request. ${rangeText}`,
          valuationMin: compsResult.valuation?.min ?? null,
          valuationMax: compsResult.valuation?.max ?? null,
          compsUsed: compsResult.compsUsed,
        },
      };

      const leadController = new AbortController();
      const leadTimeout = setTimeout(() => leadController.abort(), 5000);

      try {
        const response = await fetch(`${baseUrl}/api/lead/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leadPayload),
          signal: leadController.signal,
        });

        clearTimeout(leadTimeout);

        if (!response.ok) {
          const errorText = await response.text().catch(() => "");
          intakeStatus = "failed";
          intakeError = `status ${response.status}: ${errorText || "Lead intake failed"}`;
          console.error("[Valuation] Lead intake failed:", intakeError);
        } else {
          const intakeResult = await response.json().catch(() => ({}));
          masterRecordId = intakeResult.master_record_id ?? null;
          enzoRecordId = intakeResult.enzo_record_id ?? null;
          if (intakeResult.success === false || intakeResult.error) {
            intakeStatus = "failed";
            intakeError =
              intakeResult.error ||
              intakeResult.details?.mcpError ||
              "Lead intake returned unsuccessful response";
            console.error("[Valuation] Lead intake unsuccessful:", intakeError);
          } else {
            intakeStatus = "success";
            console.log("[Valuation] Lead intake queued successfully", {
              masterRecordId,
              enzoRecordId,
            });
          }
        }
      } catch (error: any) {
        clearTimeout(leadTimeout);
        if (error?.name === "AbortError") {
          intakeStatus = "failed";
          intakeError = "Lead intake timed out after 5s";
          console.error("[Valuation] Lead intake timeout");
        } else {
          intakeStatus = "failed";
          intakeError = error instanceof Error ? error.message : "Lead intake error";
          console.error("[Valuation] Lead intake error:", error);
        }
      }
    }
  } catch (error) {
    console.error("[Valuation] Lead intake setup error:", error);
    intakeStatus = "skipped_no_data";
    intakeError = error instanceof Error ? error.message : "Lead intake setup error";
  }

  // === STABLE RESPONSE ===
  // Transform to format expected by ValuationForm.tsx
  const fullAddress = address
    ? city && state
      ? `${address}, ${city}, ${state} ${finalZip}`
      : `${address}, ${finalZip}`
    : `Zip Code: ${finalZip}`;

  const frontendValuation = compsResult.valuation
    ? {
        value: compsResult.valuation.avg,
        low: compsResult.valuation.min,
        high: compsResult.valuation.max,
        lastUpdated: new Date().toISOString(),
        address: fullAddress,
        source: "Comparable Sales Analysis",
      }
    : null;

  return NextResponse.json(
    {
      ok: true,
      success: true, // Frontend expects this
      valuation: frontendValuation,
      disclaimer: DISCLAIMER,
      intake: intakeStatus,
      intake_error: intakeError,
      master_record_id: masterRecordId,
      enzo_record_id: enzoRecordId,
      // Include raw data for debugging
      _raw: compsResult.valuation,
    },
    { headers: getCorsHeaders() }
  );
}

/**
 * Fetch sold comps and calculate value range
 * 
 * Uses: POST https://realty-in-us.p.rapidapi.com/properties/v3/list
 * with JSON body including property type filter for single-family homes
 * 
 * Improvements for accuracy:
 * 1. Filter by property type (single_family preferred)
 * 2. Request more properties (20) to have enough after filtering
 * 3. Apply outlier removal (drop top/bottom 20%) before averaging
 * 
 * Calculation: avg = average(trimmed prices), min = avg * 0.9, max = avg * 1.1
 * Returns null if fewer than 3 comps found after filtering.
 * Never throws - always returns a result.
 */
async function fetchCompsAndCalculateRange(params: {
  zipCode: string;
  city?: string;
  state?: string;
  rapidApiKey: string;
  rapidApiHost: string;
  timeoutMs: number;
}): Promise<CompsResult> {
  const { zipCode, rapidApiKey, rapidApiHost, timeoutMs } = params;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    // RapidAPI Realty in US - POST with JSON body
    const apiUrl = `https://${rapidApiHost}/properties/v3/list`;

    // Request more properties and filter by single-family type
    const requestBody = {
      postal_code: zipCode,
      status: ["sold"],
      type: ["single_family"], // Filter for single-family homes only
      limit: 20, // Request more to have enough after outlier removal
      offset: 0,
      sort: {
        field: "sold_date",
        direction: "desc",
      },
    };

    console.log("[Valuation] Fetching comps for zip:", zipCode, "type: single_family");

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-RapidAPI-Key": rapidApiKey,
        "X-RapidAPI-Host": rapidApiHost,
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      console.error("[Valuation] Comps API error:", response.status, response.statusText, errorBody);
      return { valuation: null, compsUsed: 0, fallback: false };
    }

    const data = await response.json();

    // Extract sold prices from response
    const allPrices = extractSoldPrices(data);
    
    console.log(`[Valuation] Raw prices found: ${allPrices.length}`, allPrices.map(p => `$${p.toLocaleString()}`).join(", "));

    // Apply outlier removal: drop top and bottom 20%
    const trimmedPrices = removeOutliers(allPrices, 0.2);
    const compsUsed = trimmedPrices.length;

    console.log(`[Valuation] After outlier removal (20%): ${compsUsed} comps`);

    // Require at least 3 comps for a valid valuation
    if (compsUsed < 3) {
      console.log(`[Valuation] compsUsed=${compsUsed} - insufficient (need >= 3), returning null`);
      return { valuation: null, compsUsed, fallback: true };
    }

    // Calculate: avg = average(trimmed prices), min = avg * 0.9, max = avg * 1.1
    const sum = trimmedPrices.reduce((a, b) => a + b, 0);
    const avg = Math.round(sum / compsUsed);
    const min = Math.round(avg * 0.9);
    const max = Math.round(avg * 1.1);

    console.log(`[Valuation] compsUsed=${compsUsed} avg=${avg} min=${min} max=${max}`);

    return {
      valuation: {
        min,
        max,
        avg,
        compsUsed,
        method: "comps_range",
      },
      compsUsed,
      fallback: false,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("[Valuation] Comps API timeout after", timeoutMs, "ms");
    } else {
      console.error("[Valuation] Comps API error:", error);
    }
    return { valuation: null, compsUsed: 0, fallback: false };
  }
}

/**
 * Remove outliers from a price array
 * Drops the top and bottom percentage of values
 * @param prices - Array of prices
 * @param trimPercent - Percentage to trim from each end (0.2 = 20%)
 */
function removeOutliers(prices: number[], trimPercent: number): number[] {
  if (prices.length < 5) {
    // Not enough data to trim, return as-is
    return prices;
  }

  // Sort prices
  const sorted = [...prices].sort((a, b) => a - b);
  
  // Calculate how many to trim from each end
  const trimCount = Math.floor(sorted.length * trimPercent);
  
  if (trimCount === 0) {
    return sorted;
  }

  // Return middle portion (excluding top and bottom trimPercent)
  return sorted.slice(trimCount, sorted.length - trimCount);
}

/**
 * Extract sold prices from API response
 * Handles various response formats from Realty in US API
 * Defensive: coerces to numbers, drops NaN/0/negative
 */
function extractSoldPrices(data: any): number[] {
  const prices: number[] = [];

  if (!data) return prices;

  // Handle different response structures
  let properties: any[] = [];

  if (Array.isArray(data)) {
    properties = data;
  } else if (data.data?.results && Array.isArray(data.data.results)) {
    properties = data.data.results;
  } else if (data.data?.home_search?.results && Array.isArray(data.data.home_search.results)) {
    properties = data.data.home_search.results;
  } else if (data.results && Array.isArray(data.results)) {
    properties = data.results;
  } else if (data.properties && Array.isArray(data.properties)) {
    properties = data.properties;
  } else if (data.home_search?.results && Array.isArray(data.home_search.results)) {
    properties = data.home_search.results;
  }

  for (const prop of properties) {
    if (!prop || typeof prop !== "object") continue;

    const extractedPrice = extractPriceFromProperty(prop);
    if (extractedPrice !== null) {
      prices.push(extractedPrice);
    }
  }

  return prices;
}

/**
 * Extract price from a single property object
 * Tries common field names and nested structures
 */
function extractPriceFromProperty(prop: any): number | null {
  // Price field names in priority order
  const priceFields = [
    "sold_price",
    "last_sold_price",
    "price",
    "list_price",
    "sold_for",
    "sale_price",
    "lastSoldPrice",
    "soldPrice",
    "salePrice",
  ];

  // Try direct fields first
  for (const field of priceFields) {
    const value = coerceToPrice(prop[field]);
    if (value !== null) return value;
  }

  // Try nested in description object
  if (prop.description && typeof prop.description === "object") {
    for (const field of priceFields) {
      const value = coerceToPrice(prop.description[field]);
      if (value !== null) return value;
    }
  }

  // Try nested in price object
  if (prop.price && typeof prop.price === "object") {
    const value = coerceToPrice(prop.price.value || prop.price.amount);
    if (value !== null) return value;
  }

  // Try nested in last_sale object
  if (prop.last_sale && typeof prop.last_sale === "object") {
    const value = coerceToPrice(prop.last_sale.price || prop.last_sale.amount);
    if (value !== null) return value;
  }

  return null;
}

/**
 * Coerce a value to a valid price number
 * Returns null for NaN, 0, negative, or values < 10000 (likely invalid)
 */
function coerceToPrice(value: any): number | null {
  if (value === null || value === undefined) return null;

  let num: number;

  if (typeof value === "number") {
    num = value;
  } else if (typeof value === "string") {
    // Remove currency symbols, commas, spaces
    const cleaned = value.replace(/[^0-9.-]/g, "");
    num = parseFloat(cleaned);
  } else {
    return null;
  }

  // Validate: must be a positive number >= 10000 (filter out garbage)
  if (isNaN(num) || num <= 0 || num < 10000) {
    return null;
  }

  return Math.round(num);
}
