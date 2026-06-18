"use client";

import { useState, useEffect } from "react";
import { X, Home, TrendingUp } from "lucide-react";
import ValuationForm from "./ValuationForm";

interface ValuationPopupProps {
  delay?: number; // Delay in seconds before showing popup
}

export default function ValuationPopup({ delay = 90 }: ValuationPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Listen for manual trigger event
    const handleManualOpen = () => {
      // Check if any popup already shown before opening
      const anyPopupShown = sessionStorage.getItem("anyPopupShown");
      if (anyPopupShown === "true") {
        return; // Don't open if another popup already shown
      }
      
      setIsOpen(true);
      setHasShown(true);
      sessionStorage.setItem("valuationPopupShown", "true");
      sessionStorage.setItem("anyPopupShown", "true");
    };

    window.addEventListener("openValuationPopup", handleManualOpen);

    // Set timer to show popup after delay
    const timer = setTimeout(() => {
      // Re-check sessionStorage right before showing (in case another popup showed in the meantime)
      const popupShown = sessionStorage.getItem("valuationPopupShown");
      const leadMagnetShown = sessionStorage.getItem("leadMagnetPopupShown");
      const anyPopupShown = sessionStorage.getItem("anyPopupShown");
      
      // If ANY popup already shown, skip showing this one
      if (popupShown === "true" || leadMagnetShown === "true" || anyPopupShown === "true") {
        return;
      }

      setIsOpen(true);
      setHasShown(true);
      sessionStorage.setItem("valuationPopupShown", "true");
      sessionStorage.setItem("anyPopupShown", "true");
    }, delay * 1000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("openValuationPopup", handleManualOpen);
    };
  }, [delay]);

  const handleClose = () => {
    setIsOpen(false);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
      <div className="bg-zinc-900 border border-primary/30 rounded-2xl p-4 md:p-6 max-w-xl w-full max-h-[85vh] relative shadow-2xl animate-scale-in overflow-hidden flex flex-col my-4">
        {/* Metallic background effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5 opacity-50 pointer-events-none"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none"></div>
        
        {/* Close Button - Always visible at top right */}
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 md:top-4 md:right-4 p-2 text-zinc-400 hover:text-white transition-colors z-[9999] rounded-full hover:bg-zinc-800 bg-zinc-900/80 shadow-lg"
          aria-label="Close popup"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Content - Scrollable */}
        <div className="relative z-10 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="mb-4">
            <div className="flex items-start md:items-center gap-2 mb-3">
              <div className="w-10 h-10 bg-primary/20 border border-primary/30 rounded-full flex items-center justify-center flex-shrink-0">
                <Home className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-primary text-xs font-semibold uppercase tracking-wider">Free Tool</p>
                <h2 className="text-xl md:text-2xl font-bold text-white leading-tight">
                  Get Your <span className="text-primary">Home Valuation</span>
                </h2>
              </div>
            </div>
            <p className="text-zinc-300 text-sm leading-relaxed">
              Discover your home's estimated value instantly. Get a professional valuation report based on current market data and comparable sales in your area.
            </p>
          </div>

          {/* Valuation Form */}
          <div className="border-t border-zinc-700 pt-4">
            <ValuationForm 
              onSuccess={(data) => {
                // Close popup after successful submission
                setTimeout(() => {
                  handleClose();
                }, 2000);
              }}
            />
          </div>

          {/* Footer Note */}
          <p className="text-zinc-500 text-xs text-center mt-4 pt-4 border-t border-zinc-800">
            Your information is secure and will only be used to provide your home valuation.
          </p>
        </div>
      </div>
    </div>
  );
}
