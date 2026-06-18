"use client";

import { useEffect } from "react";

function dispatchAnalytics(event: "view_card") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("analytics", {
      detail: { event },
    }),
  );
}

export default function CardPage() {
  useEffect(() => {
    dispatchAnalytics("view_card");
  }, []);

  const cardAppUrl = process.env.NEXT_PUBLIC_CARD_APP_URL;

  return (
    <div className="min-h-screen bg-zinc-950">
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase">
            Card Generator
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            Your Glaze Card
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto mb-10">
            Open the Glaze Card Generator to create your snapshot and keep momentum.
          </p>

          {cardAppUrl ? (
            <a
              href={cardAppUrl}
              className="btn-luxury inline-flex items-center gap-2 px-10 py-4 justify-center"
              target="_blank"
              rel="noreferrer"
              data-testid="button-open-card-generator"
            >
              Open Card Generator
            </a>
          ) : (
            <button
              className="btn-luxury inline-flex items-center gap-2 px-10 py-4 justify-center opacity-60 cursor-not-allowed"
              disabled
              data-testid="button-open-card-generator-disabled"
              title="Set NEXT_PUBLIC_CARD_APP_URL to enable"
            >
              Open Card Generator
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

