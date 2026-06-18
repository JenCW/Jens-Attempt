"use client";

/* ProcessLine — the done-for-you process as a vertical progress line.

   A hairline runs down the left edge of the steps. A teal fill draws down it
   as the section scrolls through the viewport, tracking progress. Each step
   has a node on the line, a numbered label, a title, and a body.

   Reduced motion: the fill renders complete, steps render in place. */

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { MotionTextReveal } from "@/components/motion/MotionTextReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

type Step = { n: string; title: string; body: string };

export function ProcessLine({
  eyebrow,
  heading,
  steps,
}: {
  eyebrow?: string;
  heading?: React.ReactNode;
  steps: Step[];
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 70%", "end 60%"],
  });
  const fillHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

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

        {/* Steps with the progress line */}
        <ol ref={ref} className="relative mt-[clamp(48px,7vw,88px)]">
          {/* Track */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-[7px] top-2 w-px bg-border"
          />
          {/* Fill */}
          {reduce ? (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-[7px] top-2 w-px bg-accent"
            />
          ) : (
            <motion.span
              aria-hidden="true"
              className="absolute left-[7px] top-2 w-px origin-top bg-accent"
              style={{ height: fillHeight }}
            />
          )}

          {steps.map((step, i) => (
            <li
              key={step.n}
              className="relative pl-[clamp(36px,4vw,56px)] pb-[clamp(40px,5vw,72px)] last:pb-0"
            >
              {/* Node on the line */}
              <span
                aria-hidden="true"
                className="absolute left-0 top-1 block h-[15px] w-[15px] rounded-pill border border-accent-border bg-bg-deep"
              />
              <span
                aria-hidden="true"
                className="absolute left-[5px] top-[9px] block h-[5px] w-[5px] rounded-pill bg-accent-bright"
              />

              <ScrollReveal delay={i * 0.05}>
                <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
                  {step.n}
                </span>
                <h3 className="mt-3 text-h3 font-normal tracking-tight text-fg1">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-narrow text-body font-light leading-relaxed text-fg2">
                  {step.body}
                </p>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
