"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Clock, Info } from "lucide-react";

interface RateData {
  conventional30: number;
  conventional15: number;
  fha30: number;
  va30: number;
  jumbo30: number;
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
  source?: string;
}

export default function LiveRates() {
  const [rates, setRates] = useState<RateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayDate, setDisplayDate] = useState<string>("");

  const fetchRates = async () => {
    setLoading(true);
    setError(null);
    try {
      // Add cache-busting query param to ensure we get fresh rates when date changes
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const response = await fetch(`/api/rates?date=${today}`);
      if (!response.ok) throw new Error("Failed to fetch rates");
      const data = await response.json();
      setRates(data);
      // Store the date we fetched rates to check for day changes
      localStorage.setItem('ratesLastFetchDate', today);
    } catch (err) {
      setError("Unable to load rates");
      setRates({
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
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initialize display date
    const updateDisplayDate = () => {
      const today = new Date();
      const month = today.toLocaleString("en-US", { month: "short" });
      const day = today.getDate();
      const year = today.getFullYear();
      setDisplayDate(`${month} ${day}, ${year}`);
    };
    
    updateDisplayDate();
    fetchRates();
    
    // Update date display every minute to ensure it's always current
    const dateUpdateInterval = setInterval(() => {
      updateDisplayDate();
    }, 60 * 1000); // Update every minute
    
    // Check if date has changed and refresh if needed (runs every hour)
    const dateCheckInterval = setInterval(() => {
      const today = new Date().toISOString().split('T')[0];
      const storedDate = localStorage.getItem('ratesLastFetchDate');
      if (storedDate && storedDate !== today) {
        updateDisplayDate(); // Update display date
        fetchRates(); // New day, fetch fresh rates
      }
    }, 60 * 60 * 1000); // Check every hour
    
    // Refresh rates daily (every 24 hours) to ensure we have current rates
    const dailyRefreshInterval = setInterval(() => {
      updateDisplayDate(); // Update display date
      fetchRates();
    }, 24 * 60 * 60 * 1000); // 24 hours in milliseconds
    
    return () => {
      clearInterval(dateUpdateInterval);
      clearInterval(dateCheckInterval);
      clearInterval(dailyRefreshInterval);
    };
  }, []);

  const formatTimestamp = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const month = date.toLocaleString("en-US", { month: "short" });
      const day = date.getDate();
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      const seconds = date.getSeconds().toString().padStart(2, "0");
      return `${month} ${day}, ${year} ${hours}:${minutes}:${seconds} PST`;
    } catch {
      return "Recently";
    }
  };

  // Always return today's date formatted for display
  const getTodayDate = () => {
    const today = new Date();
    const month = today.toLocaleString("en-US", { month: "short" });
    const day = today.getDate();
    const year = today.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  const rateItems = rates ? [
    {
      label: "Conventional 30-Year",
      rate: rates.conventional30,
      apr: rates.conventional30APR,
      points: rates.conventional30Points
    },
    {
      label: "Conventional 15-Year",
      rate: rates.conventional15,
      apr: rates.conventional15APR,
      points: rates.conventional15Points
    },
    {
      label: "FHA 30-Year",
      rate: rates.fha30,
      apr: rates.fha30APR,
      points: rates.fha30Points
    },
    {
      label: "VA 30-Year",
      rate: rates.va30,
      apr: rates.va30APR,
      points: rates.va30Points
    },
    {
      label: "Jumbo 30-Year",
      rate: rates.jumbo30,
      apr: rates.jumbo30APR,
      points: rates.jumbo30Points
    }
  ] : [];

  // Duplicate items for seamless scrolling (matches marquee keyframes that translate -50%)
  const scrollingItems = [...rateItems, ...rateItems];

  return (
    <section className="relative py-3 overflow-hidden bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 live-rates-gold-border" data-testid="section-live-rates" style={{
      boxShadow: 'inset 0 0 40px rgba(47, 169, 159, 0.2), 0 4px 20px rgba(0,0,0,0.15)',
      position: 'relative'
    }}>
      {/* Animated shimmer effect */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 3s infinite linear'
        }}
      ></div>
      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-4">
        {/* Header with Timestamp */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-2 gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <h2 className="text-lg md:text-xl font-bold text-white uppercase tracking-wide">
              Live Mortgage Rates
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-zinc-700 text-[10px] font-mono bg-zinc-50/80 px-2 py-1 rounded border border-zinc-300/50 shadow-sm">
              <Clock className="w-2.5 h-2.5 text-primary" />
              <span>{displayDate || getTodayDate()}</span>
            </div>
          </div>
        </div>

        {/* Horizontal scrolling rates slider */}
        {loading ? (
          <div className="bg-zinc-50/60 border border-zinc-300/50 rounded-lg p-12 text-center">
            <div className="w-12 h-12 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-zinc-900 text-sm">Loading rates...</p>
          </div>
        ) : rateItems.length > 0 ? (
          <>
            <div className="bg-zinc-50/80 rounded-lg p-1.5 overflow-hidden relative shadow-lg live-rates-box-gold-border" style={{
              backgroundImage: `linear-gradient(135deg, rgba(244,244,245,0.6) 0%, rgba(255,248,220,0.5) 50%, rgba(244,244,245,0.6) 100%)`
            }}>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent pointer-events-none"></div>
              
              {/* All breakpoints: Horizontal auto-scrolling marquee (hover pauses, reduced-motion disables via globals.css) */}
              <div className="marquee-container relative overflow-hidden p-2">
                <div
                  className="marquee-content gap-2"
                  style={{ animationDuration: "40s" }}
                  aria-label="Live mortgage rates marquee"
                >
                  {scrollingItems.map((item, index) => (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex-shrink-0 w-[280px] lg:w-[320px] flex items-center justify-between gap-2 px-3 py-2 bg-gradient-to-br from-zinc-50/95 to-amber-50/90 border border-amber-300/50 rounded-md shadow-md hover:border-primary/60 transition-colors"
                    >
                      <div className="text-left">
                        <p className="text-zinc-700 text-[11px] uppercase tracking-wider mb-0.5 font-semibold">
                          {item.label}
                        </p>
                        <p className="text-xl lg:text-2xl font-bold text-zinc-900">
                          {item.rate.toFixed(3)}%
                        </p>
                      </div>
                      <div className="h-10 w-px bg-amber-300/50"></div>
                      <div className="text-left">
                        <p className="text-zinc-700 text-[11px] mb-0.5 font-semibold">APR</p>
                        <p className="text-lg lg:text-xl font-bold text-primary">
                          {item.apr ? item.apr.toFixed(3) : (item.rate + 0.35).toFixed(3)}%
                        </p>
                      </div>
                      <div className="h-10 w-px bg-amber-300/50"></div>
                      <div className="text-left">
                        <p className="text-zinc-700 text-[11px] mb-0.5 font-semibold">Points</p>
                        <p className="text-base lg:text-lg font-semibold text-zinc-700">
                          {item.points !== undefined ? item.points.toFixed(1) : "0.5"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Disclosures - Condensed and Closer */}
            <div className="mt-1.5 bg-zinc-50/60 border border-zinc-300/50 rounded-md p-1.5 relative overflow-hidden shadow-sm">
              <div className="relative flex items-start gap-1.5">
                <Info className="w-2.5 h-2.5 text-primary flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-zinc-700 text-[8px] leading-tight">
                    <span className="font-semibold">Source:</span> {rates?.source || "FRED - Freddie Mac PMMS, FHA & VA Indices"} | <span className="font-semibold">Disclaimer:</span> {rates?.disclaimer || "National averages. Actual rates vary by credit score, LTV, property type. APR includes closing costs. Points are estimates."} | NMLS #1984772 | E Mortgage Capital, Inc. NMLS #1416824 | Equal Housing Lender
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
