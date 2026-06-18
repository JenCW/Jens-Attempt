"use client";

/* EditorialHero — the page hero that assembles on load.

   On mount: thin rule lines draw across, the eyebrow/ticks fade in, the
   headline locks in word-by-word via MotionTextReveal, the sub follows, and
   the CTAs arrive last. The background stays calm — one teal moment only.

   Reduced motion: everything renders in place, no transforms (the rule lines
   render full-width, the headline shows plainly through MotionTextReveal). */

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { MotionTextReveal } from "@/components/motion/MotionTextReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

const EASE = [0.16, 1, 0.3, 1] as const;

type Cta = { label: string; href: string };

export function EditorialHero({
  eyebrow,
  headline,
  sub,
  primaryCta,
  secondaryCta,
}: {
  eyebrow?: string;
  headline: React.ReactNode;
  sub?: string;
  primaryCta?: Cta;
  secondaryCta?: Cta;
}) {
  const reduce = useReducedMotion();

  // A rule line that draws across on load.
  const Rule = ({ delay = 0 }: { delay?: number }) =>
    reduce ? (
      <span className="block h-px w-full bg-border" aria-hidden="true" />
    ) : (
      <motion.span
        aria-hidden="true"
        className="block h-px w-full origin-left bg-border"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      />
    );

  // Fade-up helper for the bits that aren't the headline.
  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, ease: EASE, delay },
        };

  return (
    <section className="relative overflow-hidden px-[var(--section-pad-x)] pb-[clamp(80px,10vw,140px)] pt-[clamp(140px,18vw,240px)]">
      <div className="mx-auto max-w-content">
        {/* Top rule + eyebrow + a single registration mark — the calm frame. */}
        <Rule />
        <div className="flex items-center justify-between gap-6 pb-[clamp(40px,6vw,72px)] pt-5">
          {eyebrow ? (
            <motion.span
              {...fadeUp(0.15)}
              className="font-mono text-eyebrow uppercase tracking-mono text-fg3"
            >
              {eyebrow}
            </motion.span>
          ) : (
            <span aria-hidden="true" />
          )}
          <motion.span {...fadeUp(0.2)} className="text-fg4">
            <EditorialMarks variant="coords" />
          </motion.span>
        </div>

        {/* Headline — locks in via word reveal. */}
        <h1 className="max-w-[18ch] text-h1 font-normal tracking-tighter text-fg1">
          {typeof headline === "string" ? (
            <MotionTextReveal text={headline} as="span" />
          ) : (
            headline
          )}
        </h1>

        {/* Sub */}
        {sub ? (
          <motion.p
            {...fadeUp(0.5)}
            className="mt-8 max-w-narrow text-pull font-light leading-relaxed text-fg2"
          >
            {sub}
          </motion.p>
        ) : null}

        {/* CTAs — arrive last. */}
        {primaryCta || secondaryCta ? (
          <motion.div
            {...fadeUp(0.7)}
            className="mt-[clamp(40px,5vw,64px)] flex flex-wrap items-center gap-4"
          >
            {primaryCta ? (
              <Link href={primaryCta.href} className="btn-primary">
                {primaryCta.label}
              </Link>
            ) : null}
            {secondaryCta ? (
              <Link href={secondaryCta.href} className="btn-ghost">
                {secondaryCta.label}
              </Link>
            ) : null}
          </motion.div>
        ) : null}

        {/* Closing rule, drawn a beat later. */}
        <div className="mt-[clamp(56px,8vw,96px)]">
          <Rule delay={0.4} />
        </div>
      </div>
    </section>
  );
}
