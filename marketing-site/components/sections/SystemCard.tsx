"use client";

/* SystemCard — one of the five systems as an editorial plate, not a SaaS card.

   Layout: numbered plate (01..) and name up top, the one job as a mono label,
   then the plain-language problem, what it catches, and what changes for the
   owner. Hover lifts the plate a hair and lights a teal hairline across the top.

   Reduced motion: the hover lift/translate is purely CSS transitions on
   transform/opacity, which the browser already tones down; nothing essential
   lives behind motion. */

import Link from "next/link";

type SystemCardProps = {
  index: string;
  name: string;
  job: string;
  problem: string;
  catches: string | string[];
  change: string;
  href?: string;
};

export function SystemCard({
  index,
  name,
  job,
  problem,
  catches,
  change,
  href,
}: SystemCardProps) {
  const catchList = Array.isArray(catches) ? catches : [catches];

  const inner = (
    <article
      className="group relative flex h-full flex-col border border-border bg-bg-elevated p-[clamp(24px,2.4vw,36px)] transition-[transform,border-color] duration-700 ease-brand hover:-translate-y-1 hover:border-border-strong"
      style={{ borderRadius: 2 }}
    >
      {/* Teal hairline that lights across the top on hover. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent-bright transition-transform duration-700 ease-brand group-hover:scale-x-100"
      />

      {/* Plate header — index + name */}
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
          {index}
        </span>
        {href ? (
          <span
            aria-hidden="true"
            className="font-mono text-eyebrow text-fg4 transition-colors duration-500 group-hover:text-accent-bright"
          >
            →
          </span>
        ) : null}
      </div>

      <h3 className="mt-5 text-h3 font-normal tracking-tight text-fg1">{name}</h3>

      {/* The one job */}
      <p className="mt-3 font-mono text-eyebrow uppercase tracking-mono text-accent">
        {job}
      </p>

      {/* Hairline divider */}
      <span className="my-6 block h-px w-full bg-border" aria-hidden="true" />

      {/* Problem */}
      <p className="text-body font-light leading-relaxed text-fg2">{problem}</p>

      {/* What it catches */}
      <div className="mt-6">
        <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
          What it catches
        </span>
        <ul className="mt-3 flex flex-col gap-2">
          {catchList.map((c, i) => (
            <li
              key={i}
              className="flex gap-3 text-[15px] font-light leading-relaxed text-fg3"
            >
              <span className="mt-2 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
              {c}
            </li>
          ))}
        </ul>
      </div>

      {/* What changes for the owner — pushed to the foot of the plate */}
      <div className="mt-auto pt-6">
        <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
          What changes
        </span>
        <p className="mt-2 text-[15px] font-light leading-relaxed text-fg2">
          {change}
        </p>
      </div>
    </article>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}
