"use client";

import { Phone } from "lucide-react";
import EnzoLogo from "./EnzoLogo";

/**
 * MinimalHeader Component
 *
 * Used ONLY on landing pages (conversion funnels)
 * Purpose: Eliminate navigation distractions, focus user on ONE action
 *
 * Contains ONLY:
 * - Logo (links to home) - positioned top left
 * - Phone number (call to action)
 *
 * NO navigation menu, NO other links
 * Embodies "Ferrari with one steering wheel" principle
 */

interface MinimalHeaderProps {
  phoneNumber?: string;
  phoneDisplay?: string;
}

export default function MinimalHeader({
  phoneNumber = "+18003334444",
  phoneDisplay = "(800) 333-4444"
}: MinimalHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-zinc-950/95 backdrop-blur-md border-b border-metallic-gold">
      <div className="max-w-7xl mx-auto flex justify-between items-center py-3 px-4 md:px-6">
        {/* Logo - Positioned top left, links back to home */}
        <EnzoLogo size="lg" />

        {/* Phone CTA - Primary contact method */}
        <a
          href={`tel:${phoneNumber}`}
          className="flex items-center gap-2 text-lg font-semibold text-primary hover:text-primary/90 transition-colors"
          aria-label="Call Enzo Maldini"
        >
          <Phone className="w-5 h-5" />
          <span className="hidden sm:inline">{phoneDisplay}</span>
        </a>
      </div>
    </header>
  );
}
