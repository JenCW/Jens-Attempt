"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Copy, Check } from "lucide-react";
import ToolLeadCapture from "@/app/components/ToolLeadCapture";

const MortgageCalculator = dynamic(() => import("@/app/components/MortgageCalculator"), { 
  ssr: false,
  loading: () => <div className="h-96 flex items-center justify-center text-zinc-400">Loading calculator...</div>
});

export default function CalculatorClient() {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("idle");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#2fa99f20,transparent_55%)]" />
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative max-w-5xl mx-auto text-center">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase">Standalone Tool</p>
          <h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide"
            data-testid="text-calculator-title"
          >
            Mortgage Calculators
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto mb-8">
            Get instant estimates for monthly payments, affordability, and refinance savings. No signup required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-6 py-3 border border-primary/40 text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors"
              data-testid="button-copy-calculator-link"
            >
              {copyStatus === "copied" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copyStatus === "copied" ? "Link Copied" : "Copy Share Link"}
            </button>
            <div className="inline-flex items-center gap-4 text-xs text-zinc-300">
              <span className="px-3 py-1 border border-zinc-700 rounded-full">No login</span>
              <span className="px-3 py-1 border border-zinc-700 rounded-full">60-second estimates</span>
              <span className="px-3 py-1 border border-zinc-700 rounded-full">Mobile friendly</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20 px-6">
        <div className="max-w-5xl mx-auto bg-zinc-900 border border-metallic-gold p-8 md:p-12 shadow-2xl">
          <MortgageCalculator />
        </div>
      </section>

      <ToolLeadCapture
        source="tool_calculator"
        title="Want A Custom Quote?"
        description="We’ll run the numbers for your exact scenario."
        leadType="Purchase"
        message="Mortgage calculator tool inquiry"
      />

      <section className="py-20 px-6 bg-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready to Get Your Personalized Rate?
          </h2>
          <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
            These calculators provide estimates. For accurate rates and terms tailored to your situation, let's talk.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
              data-testid="button-calculator-apply"
            >
              Get My Quote
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border border-primary text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors"
              data-testid="button-calculator-contact"
            >
              Talk to Enzo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
