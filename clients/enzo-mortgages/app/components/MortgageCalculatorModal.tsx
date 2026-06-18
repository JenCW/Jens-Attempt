"use client";

import { useState } from "react";
import { X } from "lucide-react";
import MortgageCalculator from "./MortgageCalculator";

interface MortgageCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "payment" | "affordability" | "refinance";
}

/**
 * Modal wrapper for the mortgage calculator
 * Opens as a fullscreen overlay with the interactive calculator
 */
export default function MortgageCalculatorModal({ isOpen, onClose, defaultTab = "payment" }: MortgageCalculatorModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-start md:items-center justify-center bg-black/90 backdrop-blur-sm p-0 md:p-4 animate-fade-in overflow-y-auto">
      <div className="bg-zinc-900 border-0 md:border-2 border-metallic-gold rounded-none md:rounded-2xl w-full max-w-6xl relative shadow-2xl animate-scale-in min-h-full md:min-h-0 md:my-4 md:max-h-[90vh] flex flex-col">
        {/* Metallic background effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5 opacity-50 pointer-events-none md:rounded-2xl"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none md:rounded-2xl"></div>

        {/* Close Button - Sticky header on mobile */}
        <div className="sticky top-0 z-30 flex justify-end p-3 md:p-4 bg-zinc-900/95 backdrop-blur-sm md:bg-transparent md:absolute md:top-0 md:right-0 border-b md:border-b-0 border-zinc-800">
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-800 border border-metallic-gold"
            aria-label="Close calculator"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 p-4 md:p-6 lg:p-8 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="mb-6 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 uppercase tracking-wide">
              Interactive Mortgage Calculator
            </h2>
            <p className="text-zinc-400 text-sm md:text-base">
              Play around with the numbers to see what works best for you
            </p>
          </div>

          {/* Calculator Component */}
          <MortgageCalculator defaultTab={defaultTab} />
        </div>
      </div>
    </div>
  );
}
