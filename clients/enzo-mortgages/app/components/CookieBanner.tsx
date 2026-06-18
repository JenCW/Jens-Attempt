"use client";

import { useState, useEffect } from "react";
import { X, Cookie } from "lucide-react";
import Link from "next/link";

export default function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already accepted cookies
    const cookieConsent = localStorage.getItem("cookieConsent");
    if (!cookieConsent) {
      // Small delay to not be intrusive
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem("cookieConsent", "declined");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50 animate-fade-in-up">
      <div className="bg-zinc-900 border border-metallic-gold rounded-lg shadow-2xl p-4 flex items-start gap-3">
        <Cookie className="w-5 h-5 text-[#d4af37] flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-white text-sm mb-2">
            We use cookies to enhance your experience and analyze site usage. By continuing, you agree to our{" "}
            <Link href="/privacy" className="text-[#d4af37] hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handleAccept}
              className="px-4 py-1.5 bg-[#d4af37] text-zinc-900 text-xs font-semibold rounded hover:bg-[#f4d03f] transition-colors"
            >
              Accept
            </button>
            <button
              onClick={handleDecline}
              className="px-4 py-1.5 bg-zinc-800 border border-zinc-600 text-white text-xs font-semibold rounded hover:bg-zinc-700 transition-colors"
            >
              Decline
            </button>
          </div>
        </div>
        <button
          onClick={handleDecline}
          className="text-zinc-400 hover:text-white transition-colors flex-shrink-0"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
