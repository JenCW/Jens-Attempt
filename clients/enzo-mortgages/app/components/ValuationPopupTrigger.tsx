"use client";

import { useState } from "react";
import { DollarSign } from "lucide-react";

/**
 * Manual trigger button for ValuationPopup
 * This component allows users to manually open the valuation popup
 * Shows as a floating action button on the page
 */
export default function ValuationPopupTrigger() {
  const [isVisible, setIsVisible] = useState(true);

  const handleClick = () => {
    // Clear the session storage flag to allow popup to show again
    sessionStorage.removeItem("valuationPopupShown");

    // Dispatch custom event to trigger popup
    window.dispatchEvent(new CustomEvent("openValuationPopup"));

    // Hide the trigger button
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-full shadow-2xl hover:scale-105 transition-transform animate-pulse-soft"
      aria-label="Get home valuation"
      title="Get Your Home's Value"
    >
      <DollarSign className="w-5 h-5" />
      <span className="hidden md:inline">Get Home Value</span>
    </button>
  );
}
