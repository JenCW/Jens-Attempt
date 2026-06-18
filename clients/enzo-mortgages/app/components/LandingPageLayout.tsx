"use client";

import { ReactNode } from "react";
import MinimalHeader from "./MinimalHeader";

/**
 * LandingPageLayout Component
 *
 * CRITICAL ARCHITECTURAL COMPONENT
 *
 * Purpose: Implement "Two-System Architecture" for maximum conversion
 *
 * System 1: Marketing Website (full nav) - Home, About, Resources, etc.
 * System 2: Conversion Funnels (NO nav, NO footer) - All /landing/* pages
 *
 * This layout is for System 2 ONLY.
 *
 * Key Principles:
 * - ONE clear path forward (fill form)
 * - NO navigation distractions (no menu)
 * - NO footer (no escape paths, no distractions)
 * - Embodies "Ferrari with one steering wheel" - curated, controlled, intentional
 * - Simple, powerful, stops people in their tracks
 * - User can: Convert (form) OR Call (phone) OR Leave (if not ready)
 *
 * Used by:
 * - /landing/va-loan
 * - /landing/buying
 * - /landing/refinance
 * - /landing/cash-out
 * - /landing/investment
 */

interface LandingPageLayoutProps {
  children: ReactNode;
  phoneNumber?: string;
  phoneDisplay?: string;
}

export default function LandingPageLayout({
  children,
  phoneNumber,
  phoneDisplay
}: LandingPageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      {/* Minimal Header - Logo (top left) + Phone Only */}
      <MinimalHeader
        phoneNumber={phoneNumber}
        phoneDisplay={phoneDisplay}
      />

      {/* Main Content - Pure Conversion Focus, No Distractions */}
      <main className="flex-1 pt-16">
        {children}
      </main>

      {/* NO FOOTER - Landing pages are distraction-free conversion machines */}
    </div>
  );
}
