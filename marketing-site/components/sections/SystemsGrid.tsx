"use client";

/* SystemsGrid — the five systems as a staggered editorial grid.

   The grid is deliberately not a clean symmetric 5-up. It runs three columns
   on desktop and lets the third card span wide as the break-rhythm moment, so
   the page never reads as a templated card wall. Each card reveals on scroll
   with a small stagger via ScrollReveal. */

import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SystemCard } from "@/components/sections/SystemCard";

type System = {
  index: string;
  name: string;
  job: string;
  problem: string;
  catches: string | string[];
  change: string;
  href?: string;
};

export function SystemsGrid({ systems }: { systems: System[] }) {
  return (
    <div className="grid grid-cols-1 gap-[clamp(16px,1.8vw,28px)] md:grid-cols-2 lg:grid-cols-3">
      {systems.map((s, i) => {
        // Break-rhythm: let the third card span two columns on the wide grid.
        const wide = i === 2 ? "lg:col-span-2" : "";
        // Stagger the reveal across the row.
        const delay = (i % 3) * 0.08;
        return (
          <ScrollReveal key={s.index} delay={delay} className={`h-full ${wide}`}>
            <SystemCard {...s} />
          </ScrollReveal>
        );
      })}
    </div>
  );
}
