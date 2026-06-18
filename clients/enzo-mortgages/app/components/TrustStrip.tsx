"use client";

import { Shield, Building2, Home } from "lucide-react";
import Link from "next/link";

export default function TrustStrip() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-4 px-6 bg-zinc-900/50 border-y border-zinc-800">
      {/* NMLS */}
      <div className="flex items-center gap-2 text-zinc-400 text-sm">
        <Shield className="w-4 h-4 text-primary" />
        <span>
          NMLS #<Link href="https://www.nmlsconsumeraccess.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 transition-colors underline">1984772</Link>
        </span>
      </div>

      {/* Divider */}
      <div className="w-px h-6 bg-zinc-700" />

      {/* Broker/Company */}
      <div className="flex items-center gap-2 text-zinc-400 text-sm">
        <Building2 className="w-4 h-4 text-primary" />
        <span>
          E Mortgage Capital, Inc. — NMLS #<Link href="https://www.nmlsconsumeraccess.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 transition-colors underline">1416824</Link>
        </span>
      </div>

      {/* Divider */}
      <div className="w-px h-6 bg-zinc-700" />

      {/* Equal Housing Lender */}
      <div className="flex items-center gap-2 text-zinc-400 text-sm">
        <Home className="w-4 h-4 text-primary" />
        <span>Equal Housing Lender</span>
      </div>
    </div>
  );
}
