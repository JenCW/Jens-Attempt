"use client";

/* CTASection — the closing plate of a page. One teal moment, calm frame.

   A bracketed editorial plate on the deep panel: a drawn rule across the top,
   the heading via word reveal, a short body, then the primary (and optional
   secondary) CTA. The single teal accent is the plus mark in the corner and
   the liquid primary pill — nothing else competes.

   Reduced motion: rule and content render in place. */

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { MotionTextReveal } from "@/components/motion/MotionTextReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

const EASE = [0.16, 1, 0.3, 1] as const;

type Cta = { label: string; href: string };

export function CTASection({
  heading,
  body,
  cta,
  secondary,
}: {
  heading: React.ReactNode;
  body?: string;
  cta: Cta;
  secondary?: Cta;
}) {
  const reduce = useReducedMotion();

  const rule = reduce
    ? {}
    : {
        initial: { scaleX: 0 },
        whileInView: { scaleX: 1 },
        viewport: { once: true, margin: "0px 0px -12% 0px" },
        transition: { duration: 1.1, ease: EASE },
      };

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "0px 0px -12% 0px" },
          transition: { duration: 0.8, ease: EASE, delay },
        };

  return (
    <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
      <div
        className="relative mx-auto max-w-content overflow-hidden border border-border bg-bg-deep px-[clamp(28px,5vw,80px)] py-[clamp(64px,9vw,120px)]"
        style={{ borderRadius: 2 }}
      >
        {/* Corner accent — the one teal moment. */}
        <span className="pointer-events-none absolute right-[clamp(20px,3vw,40px)] top-[clamp(20px,3vw,40px)] text-fg4">
          <EditorialMarks variant="plus" />
        </span>

        {/* Drawn rule */}
        <motion.span
          aria-hidden="true"
          className="block h-px w-full origin-left bg-border"
          {...rule}
        />

        <div className="pt-[clamp(40px,5vw,64px)]">
          <h2 className="max-w-[20ch] text-h2 font-normal tracking-tighter text-fg1">
            {typeof heading === "string" ? (
              <MotionTextReveal text={heading} as="span" />
            ) : (
              heading
            )}
          </h2>

          {body ? (
            <motion.p
              {...fade(0.3)}
              className="mt-6 max-w-narrow text-pull font-light leading-relaxed text-fg2"
            >
              {body}
            </motion.p>
          ) : null}

          <motion.div
            {...fade(0.45)}
            className="mt-[clamp(36px,5vw,56px)] flex flex-wrap items-center gap-4"
          >
            <Link href={cta.href} className="btn-primary">
              {cta.label}
            </Link>
            {secondary ? (
              <Link href={secondary.href} className="btn-ghost">
                {secondary.label}
              </Link>
            ) : null}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
