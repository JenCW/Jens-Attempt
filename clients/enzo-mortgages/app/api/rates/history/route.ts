import { NextResponse } from 'next/server';

/**
 * Historical Mortgage Rates API - Provides past year of rates for graphing
 * 
 * Fetches historical data from FRED API for Conventional, FHA, and VA rates
 */

interface HistoricalRatePoint {
  date: string;
  conventional30: number | null;
  fha30: number | null;
  va30: number | null;
}

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour
let historyCache: { data: HistoricalRatePoint[]; timestamp: number } | null = null;

async function fetchFREDHistory(seriesId: string, days: number = 365): Promise<{ date: string; value: number | null }[]> {
  try {
    const apiKey = process.env.FRED_API_KEY;
    if (!apiKey) return [];

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json&observation_start=${startDateStr}&observation_end=${endDateStr}&sort_order=asc`;
    const response = await fetch(url, { next: { revalidate: 3600 } });

    if (!response.ok) throw new Error(`FRED API error for ${seriesId}`);

    const data = await response.json();
    if (data.observations && Array.isArray(data.observations)) {
      return data.observations.map((obs: any) => ({
        date: obs.date,
        value: obs.value === '.' ? null : parseFloat(obs.value)
      }));
    }
    return [];
  } catch (error) {
    console.error(`FRED API error for ${seriesId}:`, error);
    return [];
  }
}

export async function GET() {
  try {
    // Return cached data if fresh
    if (historyCache && (Date.now() - historyCache.timestamp < CACHE_DURATION)) {
      return NextResponse.json(historyCache.data);
    }

    // Fetch historical data for all three rate types
    const [conventionalData, fhaData, vaData] = await Promise.all([
      fetchFREDHistory('MORTGAGE30US', 365),
      fetchFREDHistory('OBMMIFHA30YF', 365),
      fetchFREDHistory('OBMMIVA30YF', 365),
    ]);

    // Combine data by date
    const dateMap = new Map<string, HistoricalRatePoint>();

    // Add conventional data
    conventionalData.forEach(point => {
      if (!dateMap.has(point.date)) {
        dateMap.set(point.date, { date: point.date, conventional30: point.value, fha30: null, va30: null });
      } else {
        const existing = dateMap.get(point.date)!;
        existing.conventional30 = point.value;
      }
    });

    // Add FHA data
    fhaData.forEach(point => {
      if (!dateMap.has(point.date)) {
        dateMap.set(point.date, { date: point.date, conventional30: null, fha30: point.value, va30: null });
      } else {
        const existing = dateMap.get(point.date)!;
        existing.fha30 = point.value;
      }
    });

    // Add VA data
    vaData.forEach(point => {
      if (!dateMap.has(point.date)) {
        dateMap.set(point.date, { date: point.date, conventional30: null, fha30: null, va30: point.value });
      } else {
        const existing = dateMap.get(point.date)!;
        existing.va30 = point.value;
      }
    });

    // Convert to array and sort by date
    const historyData = Array.from(dateMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter(point => {
        // Only include dates where at least one rate is available
        return point.conventional30 !== null || point.fha30 !== null || point.va30 !== null;
      });

    historyCache = { data: historyData, timestamp: Date.now() };

    return NextResponse.json(historyData, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' }
    });
  } catch (error) {
    console.error('Historical rates API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch historical rates' },
      { status: 500 }
    );
  }
}
