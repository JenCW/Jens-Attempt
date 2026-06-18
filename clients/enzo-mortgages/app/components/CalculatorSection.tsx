"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import ToolTrigger from "./ToolTrigger";
import { Calculator, Home, TrendingUp } from "lucide-react";

const MortgageCalculator = dynamic(() => import("./MortgageCalculator"), { 
  ssr: false,
  loading: () => (
      <div className="h-96 flex items-center justify-center text-zinc-700">
      <div className="text-center">
        <div className="w-12 h-12 border border-primary/30 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        Loading calculator...
      </div>
    </div>
  )
});

export default function CalculatorSection() {
  return (
    <div className="relative" data-testid="section-calculator">
      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="grid md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto text-left">
            <ToolTrigger tool="payment" variant="icon" className="w-full">
              <div className="relative bg-gradient-to-br from-zinc-50 via-white to-zinc-50 border border-primary/30 shadow-[0_0_25px_rgba(47,169,159,0.15)] rounded-lg p-4 hover:border-primary/60 hover:shadow-[0_0_35px_rgba(47,169,159,0.25)] hover:scale-[1.02] transition-all cursor-pointer group overflow-hidden">
                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-3 mb-2 relative z-10">
                  <Calculator className="w-5 h-5 text-primary drop-shadow-[0_0_4px_rgba(47,169,159,0.5)]" />
                  <h3 className="font-semibold text-zinc-950 text-sm">Monthly Payment</h3>
                </div>
                <p className="text-xs text-zinc-700 leading-relaxed relative z-10">Calculate your monthly mortgage payment including principal, interest, taxes, and insurance.</p>
              </div>
            </ToolTrigger>
            <ToolTrigger tool="affordability" variant="icon" className="w-full">
              <div className="relative bg-gradient-to-br from-zinc-50 via-white to-zinc-50 border border-primary/30 shadow-[0_0_25px_rgba(47,169,159,0.15)] rounded-lg p-4 hover:border-primary/60 hover:shadow-[0_0_35px_rgba(47,169,159,0.25)] hover:scale-[1.02] transition-all cursor-pointer group overflow-hidden">
                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-3 mb-2 relative z-10">
                  <Home className="w-5 h-5 text-primary drop-shadow-[0_0_4px_rgba(47,169,159,0.5)]" />
                  <h3 className="font-semibold text-zinc-950 text-sm">How Much Can I Afford?</h3>
                </div>
                <p className="text-xs text-zinc-700 leading-relaxed relative z-10">See how much home you can afford based on your income, debts, and down payment.</p>
              </div>
            </ToolTrigger>
            <ToolTrigger tool="refinance" variant="icon" className="w-full">
              <div className="relative bg-gradient-to-br from-zinc-50 via-white to-zinc-50 border border-primary/30 shadow-[0_0_25px_rgba(47,169,159,0.15)] rounded-lg p-4 hover:border-primary/60 hover:shadow-[0_0_35px_rgba(47,169,159,0.25)] hover:scale-[1.02] transition-all cursor-pointer group overflow-hidden">
                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-3 mb-2 relative z-10">
                  <TrendingUp className="w-5 h-5 text-primary drop-shadow-[0_0_4px_rgba(47,169,159,0.5)]" />
                  <h3 className="font-semibold text-zinc-950 text-sm">Refinance Savings</h3>
                </div>
                <p className="text-xs text-zinc-700 leading-relaxed relative z-10">Calculate how much you could save by refinancing your current mortgage.</p>
              </div>
            </ToolTrigger>
          </div>
        </div>
        
        <div className="relative bg-gradient-to-br from-zinc-50 via-white to-zinc-50 border border-primary/30 shadow-[0_0_30px_rgba(47,169,159,0.2)] p-6 md:p-8 lg:p-10 rounded-xl hover:border-primary/60 hover:shadow-[0_0_40px_rgba(47,169,159,0.3)] transition-all overflow-hidden">
          <div className="relative z-10">
            <MortgageCalculator />
          </div>
        </div>
      </div>
    </div>
  );
}
