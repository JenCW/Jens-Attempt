"use client";

import { usePathname } from "next/navigation";
import { Phone, Clock } from "lucide-react";
import Link from "next/link";

/**
 * Top banner displaying 24/7 phone assistance
 * Shows phone number prominently with a call-to-action
 * Hidden on landing pages (they use MinimalHeader with phone CTA)
 */
export default function PhoneAssistanceBanner() {
  const pathname = usePathname();

  // Hide on landing pages - they have their own phone CTA in MinimalHeader
  if (pathname?.startsWith("/landing")) {
    return null;
  }

  return (
    <div className="w-full bg-gradient-to-r from-primary/80 via-primary/70 to-primary/80 text-white py-1.5 px-4 border-b border-metallic-gold relative overflow-hidden">
      {/* Subtle animated shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50 animate-shimmer"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex items-center justify-center gap-2 md:gap-3 text-[10px] md:text-xs">
          <div className="flex items-center gap-1.5 md:gap-2">
            <Clock className="w-3.5 h-3.5 md:w-4 md:h-4 text-white/90 animate-pulse-soft" />
            <span className="font-medium hidden sm:inline">Support line</span>
            <span className="font-medium sm:hidden">Support</span>
          </div>

          <div className="h-4 w-px bg-white/40 hidden sm:block"></div>

          <Link
            href="tel:+19495220606"
            className="flex items-center gap-1.5 md:gap-2 font-semibold hover:underline transition-colors"
          >
            <Phone className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span className="text-xs md:text-sm">(949) 522-0606</span>
          </Link>

          <div className="h-4 w-px bg-white/40 hidden md:block"></div>

          <span className="text-[10px] hidden md:inline opacity-80">
            Questions only, no pressure
          </span>
        </div>
      </div>
    </div>
  );
}
