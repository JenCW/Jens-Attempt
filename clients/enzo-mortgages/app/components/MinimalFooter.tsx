"use client";

import Link from "next/link";

/**
 * MinimalFooter Component
 *
 * Used ONLY on landing pages (conversion funnels)
 * Purpose: Legal compliance without navigation distractions
 *
 * Contains ONLY:
 * - NMLS license information
 * - Equal Housing Lender badge
 * - State licensing
 * - Privacy & Terms links (required)
 *
 * NO navigation menu, NO additional sections, NO escape paths
 * User must either convert (form) or leave (which is fine - not their time)
 */

export default function MinimalFooter() {
  return (
    <footer className="py-8 border-t border-border bg-background">
      <div className="container px-4 md:px-6">
        {/* Legal Compliance - Required */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold">NMLS #1984772</span>
            {" | "}
            <span>Equal Housing Lender</span>
            {" | "}
            <span>Licensed in CA, AZ, NV</span>
          </p>

          {/* Required Legal Links Only */}
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-4">
            <Link
              href="/privacy"
              className="hover:text-foreground hover:underline transition-colors"
            >
              Privacy Policy
            </Link>
            <span>•</span>
            <Link
              href="/terms"
              className="hover:text-foreground hover:underline transition-colors"
            >
              Terms of Service
            </Link>
            <span>•</span>
            <Link
              href="/licensing"
              className="hover:text-foreground hover:underline transition-colors"
            >
              Licensing
            </Link>
          </p>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground mt-4">
            © {new Date().getFullYear()} Enzo Maldini. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
