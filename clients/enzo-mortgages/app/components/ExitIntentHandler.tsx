"use client";

import { useState, useEffect } from "react";
import { X, FileText, CheckCircle } from "lucide-react";
import LeadMagnet from "./LeadMagnet";

export default function ExitIntentHandler() {
  const [showPopup, setShowPopup] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Check if popup was already shown in this session
    const popupShown = sessionStorage.getItem("exitIntentShown");
    if (popupShown === "true") {
      setHasShown(true);
      return;
    }

    // Track mouse movement
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      mouseY = e.clientY;
    };

    // Detect exit intent (mouse moving toward top of screen)
    const handleMouseLeave = (e: MouseEvent) => {
      // Only trigger if mouse is moving upward (toward browser address bar)
      if (e.clientY <= 0 && mouseY < 50 && !hasShown) {
        setShowPopup(true);
        setHasShown(true);
        sessionStorage.setItem("exitIntentShown", "true");
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [hasShown]);

  const handleClose = () => {
    setShowPopup(false);
  };

  if (!showPopup) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 animate-fade-in overflow-y-auto">
      <div className="bg-zinc-900 border border-primary/30 rounded-xl p-4 sm:p-6 max-w-2xl w-full max-h-[95vh] relative shadow-2xl animate-scale-in flex flex-col my-auto">
        {/* Metallic background effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5 opacity-50 pointer-events-none rounded-xl"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none rounded-xl"></div>
        
        {/* Close Button - Always visible at top right */}
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 p-2 text-zinc-400 hover:text-white transition-colors z-20 rounded-full hover:bg-zinc-800 bg-zinc-900/80"
          aria-label="Close popup"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Content - Scrollable */}
        <div className="relative z-10 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="mb-4 md:mb-6">
            <div className="flex items-start md:items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/20 border border-primary/30 rounded-full flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-primary text-xs font-semibold uppercase tracking-wider">Free Download</p>
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white leading-tight">
                  Download: <span className="text-primary">2026 Rate Forecast</span> + Buyer's Guide
                </h2>
              </div>
            </div>
            <p className="text-zinc-300 text-sm md:text-lg leading-relaxed">
              Get our exclusive 2026 mortgage rate predictions plus a comprehensive buyer's guide. Learn what experts are forecasting for rates this year and get insider tips for navigating the market.
            </p>
          </div>

          {/* Benefits List */}
          <ul className="space-y-2 md:space-y-3 mb-4 md:mb-6">
            {[
              "2026 mortgage rate predictions from industry experts",
              "Complete buyer's guide: first-time to investment properties",
              "How to time your purchase for maximum savings",
              "Refinancing strategies for 2026",
              "Market trends and what they mean for you"
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 md:gap-3 text-zinc-300 text-sm md:text-base">
                <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Lead Magnet Form */}
          <div className="border-t border-zinc-700 pt-4 md:pt-6">
            <LeadMagnet 
              title="2026 Rate Forecast + Buyer's Guide" 
              description="Get instant access to our exclusive 2026 rate forecast and comprehensive buyer's guide. Delivered to your inbox immediately."
              magnetType="guide" 
              source="Lead Magnet" 
            />
          </div>

          {/* Footer Note */}
          <p className="text-zinc-500 text-xs text-center mt-4 pt-4 border-t border-zinc-800">
            Join thousands of homeowners who've used this guide to make smarter mortgage decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
