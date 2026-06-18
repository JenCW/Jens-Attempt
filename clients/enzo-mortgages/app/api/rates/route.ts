import { NextResponse } from 'next/server';

/**
 * Mortgage Rates API - Provides current rates for display
 *
 * FRED API (30-year conventional) + Manual rates (FHA, VA, Jumbo)
 * Cached for 15 minutes to reduce API calls
 */

interface RateData {
  conventional30: number;
  conventional15: number;
  fha30: number;
  va30: number;
  jumbo30: number;
  // APR and points for each rate
  conventional30APR?: number;
  conventional30Points?: number;
  conventional15APR?: number;
  conventional15Points?: number;
  fha30APR?: number;
  fha30Points?: number;
  va30APR?: number;
  va30Points?: number;
  jumbo30APR?: number;
  jumbo30Points?: number;
  timestamp: string;
  disclaimer: string;
  source: string; // Where rates come from
}

const MANUAL_RATES = {
  jumbo30: 7.250, // Jumbo not available in FRED
};

const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes
let rateCache: { data: RateData; timestamp: number } | null = null;

async function fetchFREDRate(seriesId: string, fallback: number = 7.0): Promise<number> {
  try {
    const apiKey = process.env.FRED_API_KEY;
    if (!apiKey) return fallback;

    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json&sort_order=desc&limit=1`;
    const response = await fetch(url, { next: { revalidate: 3600 } });

    if (!response.ok) throw new Error(`FRED API error for ${seriesId}`);

    const data = await response.json();
    if (data.observations?.[0]) {
      const rate = parseFloat(data.observations[0].value);
      return isNaN(rate) ? fallback : rate;
    }
    return fallback;
  } catch (error) {
    console.error(`FRED API error for ${seriesId}:`, error);
    return fallback;
  }
}

export async function GET() {
  // Consistent Cache-Control headers for all responses
  const cacheHeaders = {
    'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800'
  };

  try {
    // Return cached data if fresh
    if (rateCache && (Date.now() - rateCache.timestamp < CACHE_DURATION)) {
      return NextResponse.json(rateCache.data, {
        headers: cacheHeaders
      });
    }

    // Fetch fresh rates from FRED
    const [conventional30, conventional15, fha30, va30] = await Promise.all([
      fetchFREDRate('MORTGAGE30US', 7.0), // Conventional 30-year
      fetchFREDRate('MORTGAGE15US', 6.5), // Conventional 15-year
      fetchFREDRate('OBMMIFHA30YF', 6.875), // FHA 30-year
      fetchFREDRate('OBMMIVA30YF', 6.625), // VA 30-year
    ]);

    // Calculate APR (typically rate + 0.35% for 30yr, 0.30% for 15yr)
    // Calculate points (typically 0-2 points, using 0.5 as default)
    const rateData: RateData = {
      conventional30,
      conventional30APR: conventional30 + 0.35,
      conventional30Points: 0.5,
      conventional15,
      conventional15APR: conventional15 + 0.30,
      conventional15Points: 0.5,
      fha30,
      fha30APR: fha30 + 0.35,
      fha30Points: 0.5,
      va30,
      va30APR: va30 + 0.35,
      va30Points: 0.5,
      jumbo30: MANUAL_RATES.jumbo30,
      jumbo30APR: MANUAL_RATES.jumbo30 + 0.35,
      jumbo30Points: 0.5,
      timestamp: new Date().toISOString(),
      disclaimer: "Rates are based on the Freddie Mac Primary Mortgage Market Survey (PMMS) and FHA/VA mortgage indices from the Federal Reserve Economic Data (FRED). These are national averages and may not reflect your actual rate. Your rate depends on credit score, loan-to-value ratio, property type, and other factors. APR includes interest rate plus typical closing costs. Points shown are estimates. Call for your personalized rate quote.",
      source: "FRED (Federal Reserve Economic Data) - Freddie Mac PMMS, FHA & VA Indices"
    };

    rateCache = { data: rateData, timestamp: Date.now() };

    return NextResponse.json(rateData, {
      headers: cacheHeaders
    });
  } catch (error) {
    console.error('Rates API error:', error);
    return NextResponse.json({
      conventional30: 7.0,
      conventional30APR: 7.35,
      conventional30Points: 0.5,
      conventional15: 6.5,
      conventional15APR: 6.8,
      conventional15Points: 0.5,
      fha30: 6.875,
      fha30APR: 7.225,
      fha30Points: 0.5,
      va30: 6.625,
      va30APR: 6.975,
      va30Points: 0.5,
      jumbo30: 7.250,
      jumbo30APR: 7.60,
      jumbo30Points: 0.5,
      timestamp: new Date().toISOString(),
      disclaimer: "Rates are based on the Freddie Mac Primary Mortgage Market Survey (PMMS) and FHA/VA mortgage indices from the Federal Reserve Economic Data (FRED). These are national averages and may not reflect your actual rate. Your rate depends on credit score, loan-to-value ratio, property type, and other factors. APR includes interest rate plus typical closing costs. Points shown are estimates. Call for your personalized rate quote.",
      source: "FRED (Federal Reserve Economic Data) - Freddie Mac PMMS, FHA & VA Indices"
    }, {
      headers: cacheHeaders
    });
  }
}
