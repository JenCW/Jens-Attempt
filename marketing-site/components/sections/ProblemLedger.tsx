"use client";

/* ProblemLedger — the front-office leaks laid out as an editorial ledger.

   Each row is a labelled entry on a ruled line, like a ledger page. As each
   row enters the viewport its hairline rule draws in left-to-right and the
   text fades up. One numeric column on the left keeps it reading as a record,
   not a feature list.

   Reduced motion: rules render full-width and rows render in place. */

import { motion, useReducedMotion } from "framer-motion";
import { MotionTextReveal } from "@/components/motion/MotionTextReveal";

const EASE = [0.22, 1, 0.36, 1] as const;

type Item = { label: string; line: string };

export function ProblemLedger({
  eyebrow,
  heading,
  items,
}: {
  eyebrow?: string;
  heading?: React.ReactNode;
  items: Item[];
}) {
  const reduce = useReducedMotion();

  return (
    <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
      <div className="mx-auto max-w-content">
        {/* Header */}
        {eyebrow ? (
          <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
            {eyebrow}
          </span>
        ) : null}
        {heading ? (
          <h2 className="mt-5 max-w-[20ch] text-h2 font-normal tracking-tighter text-fg1">
            {typeof heading === "string" ? (
              <MotionTextReveal text={heading} as="span" />
            ) : (
              heading
            )}
          </h2>
        ) : null}

        {/* Ledger */}
        <ul className="mt-[clamp(48px,7vw,88px)]">
          {items.map((item, i) => (
            <Row key={i} n={i + 1} item={item} reduce={!!reduce} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Row({
  n,
  item,
  reduce,
}: {
  n: number;
  item: Item;
  reduce: boolean;
}) {
  const rule = reduce
    ? {}
    : {
        initial: { scaleX: 0 },
        whileInView: { scaleX: 1 },
        viewport: { once: true, margin: "0px 0px -15% 0px" },
        transition: { duration: 1, ease: EASE },
      };

  const text = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "0px 0px -15% 0px" },
        transition: { duration: 0.7, ease: EASE, delay: 0.1 },
      };

  return (
    <li>
      {/* Drawing rule */}
      <motion.span
        aria-hidden="true"
        className="block h-px w-full origin-left bg-border"
        {...rule}
      />
      <motion.div
        className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 py-[clamp(20px,2.6vw,34px)] md:grid-cols-[3rem_18ch_1fr]"
        {...text}
      >
        <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
          {String(n).padStart(2, "0")}
        </span>
        <span className="text-h4 font-normal tracking-tight text-fg1">
          {item.label}
        </span>
        <span className="col-span-2 text-body font-light leading-relaxed text-fg2 md:col-span-1">
          {item.line}
        </span>
      </motion.div>
    </li>
  );
}
