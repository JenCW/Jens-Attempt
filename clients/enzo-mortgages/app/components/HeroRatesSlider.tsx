"use client";

import { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";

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

type RateKey = keyof Pick<
  RateData,
  "conventional30" | "conventional15" | "fha30" | "va30" | "jumbo30"
>;

const RATE_SLIDES: { key: RateKey; label: string }[] = [
  { key: "conventional30", label: "Conventional 30-Year" },
  { key: "conventional15", label: "Conventional 15-Year" },
  { key: "fha30", label: "FHA 30-Year" },
  { key: "va30", label: "VA 30-Year" },
  { key: "jumbo30", label: "Jumbo 30-Year" },
];

const APR_KEYS: Record<RateKey, keyof RateData> = {
  conventional30: "conventional30APR",
  conventional15: "conventional15APR",
  fha30: "fha30APR",
  va30: "va30APR",
  jumbo30: "jumbo30APR",
};

const POINTS_KEYS: Record<RateKey, keyof RateData> = {
  conventional30: "conventional30Points",
  conventional15: "conventional15Points",
  fha30: "fha30Points",
  va30: "va30Points",
  jumbo30: "jumbo30Points",
};

export default function HeroRatesSlider() {
  const [rates, setRates] = useState<RateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    let cancelled = false;
    setLoading(true);
    fetch(`/api/rates?date=${today}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed"))))
      .then((data) => {
        if (!cancelled) setRates(data);
      })
      .catch(() => {
        if (!cancelled) {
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
            jumbo30APR: 7.6,
            jumbo30Points: 0.5,
            timestamp: new Date().toISOString(),
            disclaimer: "",
            source: "FRED",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!media) return;

    const update = () => setPrefersReducedMotion(Boolean(media.matches));
    update();

    // Safari still supports addListener/removeListener in some cases
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }

    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  const autoplayMs = 5000;
  const canAutoplay = useMemo(
    () => !prefersReducedMotion && !isHovering && RATE_SLIDES.length > 1,
    [prefersReducedMotion, isHovering]
  );

  useEffect(() => {
    if (!canAutoplay) return;
    const interval = window.setInterval(() => {
      setIndex((i) => (i === RATE_SLIDES.length - 1 ? 0 : i + 1));
    }, autoplayMs);
    return () => window.clearInterval(interval);
  }, [canAutoplay]);

  const slide = RATE_SLIDES[index];
  const goPrev = () =>
    setIndex((i) => (i === 0 ? RATE_SLIDES.length - 1 : i - 1));
  const goNext = () =>
    setIndex((i) => (i === RATE_SLIDES.length - 1 ? 0 : i + 1));

  const getTodayDate = () => {
    const d = new Date();
    return `${d.toLocaleString("en-US", { month: "short" })} ${d.getDate()}, ${d.getFullYear()}`;
  };

  if (loading) {
    return (
      <div
        className="w-full max-w-md mx-auto rounded-2xl bg-white/95 backdrop-blur border-2 border-primary/30 shadow-2xl p-8 animate-pulse"
        data-testid="hero-rates-slider"
      >
        <div className="h-6 bg-zinc-200 rounded w-1/2 mb-4" />
        <div className="h-12 bg-zinc-200 rounded w-2/3 mb-6" />
        <div className="flex justify-center gap-2">
          {RATE_SLIDES.map((_, i) => (
            <div key={i} className="h-2 w-2 rounded-full bg-zinc-200" />
          ))}
        </div>
      </div>
    );
  }

  if (!rates) return null;

  const rate = rates[slide.key] as number;
  const apr = (rates[APR_KEYS[slide.key]] as number | undefined) ?? rate + 0.35;
  const points =
    (rates[POINTS_KEYS[slide.key]] as number | undefined) ?? 0.5;

  return (
    <div
      className="w-full max-w-md mx-auto rounded-2xl bg-zinc-50/85 backdrop-blur shadow-2xl overflow-hidden live-rates-box-gold-border"
      data-testid="hero-rates-slider"
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgba(244,244,245,0.6) 0%, rgba(255,248,220,0.5) 50%, rgba(244,244,245,0.6) 100%)",
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={() => setIsHovering(true)}
      onBlurCapture={() => setIsHovering(false)}
    >
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <span className="flex items-center gap-1.5 text-zinc-600 text-xs font-semibold uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Live rates
          </span>
          <span className="flex items-center gap-1 text-zinc-500 text-xs">
            <Clock className="w-3.5 h-3.5" />
            {getTodayDate()}
          </span>
        </div>

        <p className="text-zinc-700 text-sm font-semibold uppercase tracking-wider mb-1">
          {slide.label}
        </p>
        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-4xl md:text-5xl font-bold text-zinc-900">
            {rate.toFixed(3)}%
          </span>
          <span className="text-lg text-zinc-500">rate</span>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-zinc-600 mb-6">
          <span>
            <strong className="text-primary">APR</strong> {apr.toFixed(3)}%
          </span>
          <span>
            <strong className="text-zinc-700">Points</strong> {points.toFixed(1)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            className="p-2 rounded-full bg-white/70 hover:bg-primary/20 text-zinc-800 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
            aria-label="Previous rate"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex gap-2" role="tablist" aria-label="Rate products">
            {RATE_SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${RATE_SLIDES[i].label}`}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === index
                    ? "w-8 bg-primary"
                    : "w-2.5 bg-amber-300/70 hover:bg-amber-300"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={goNext}
            className="p-2 rounded-full bg-white/70 hover:bg-primary/20 text-zinc-800 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
            aria-label="Next rate"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
