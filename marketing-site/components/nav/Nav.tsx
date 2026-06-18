"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/* ── Wordmark ──────────────────────────────────────────────────────────────
   lowercase "branded", gradient-clipped "+" glyph only, "Flow".            */
function Wordmark() {
  return (
    <span className="wordmark text-[20px]">
      branded<span className="t-plus">+</span>Flow
    </span>
  );
}

const LINKS: Array<{ label: string; href: string }> = [
  { label: "Systems", href: "/systems" },
  { label: "For Remodelers", href: "/for-home-building-businesses" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Leak Review", href: "/front-office-leak-review" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

const CTA = { label: "Get a Leak Review", href: "/front-office-leak-review" };

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Condense on scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-700 ease-brand"
      style={{
        backgroundColor: scrolled ? "rgba(14,14,14,0.72)" : "transparent",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: scrolled
          ? "1px solid var(--border)"
          : "1px solid transparent",
      }}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-wide items-center justify-between px-[clamp(20px,6vw,80px)] transition-[height] duration-700 ease-brand"
        style={{ height: scrolled ? 64 : 88 }}
      >
        {/* Left — wordmark */}
        <Link
          href="/"
          aria-label="branded+Flow home"
          className="shrink-0"
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </Link>

        {/* Center/right — links (desktop) */}
        <ul className="hidden items-center gap-[clamp(18px,2.2vw,34px)] lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="group relative font-mono text-[12px] uppercase tracking-mono text-fg3 transition-colors duration-300 hover:text-fg1"
              >
                {l.label}
                <span
                  aria-hidden
                  className="absolute -bottom-1.5 left-0 h-px w-0 bg-accent-bright transition-[width] duration-500 ease-brand group-hover:w-full"
                />
              </Link>
            </li>
          ))}
        </ul>

        {/* Right — primary CTA (desktop) */}
        <Link
          href={CTA.href}
          className="btn-primary hidden lg:inline-flex"
          style={{ padding: "13px 26px", fontSize: 12 }}
        >
          {CTA.label}
        </Link>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative z-50 flex h-10 w-10 items-center justify-center lg:hidden"
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className="relative block h-[14px] w-[22px]">
            <span
              className="absolute left-0 block h-px w-full bg-fg1 transition-transform duration-300 ease-brand"
              style={{
                top: 0,
                transform: open ? "translateY(6px) rotate(45deg)" : "none",
              }}
            />
            <span
              className="absolute left-0 top-1/2 block h-px w-full -translate-y-1/2 bg-fg1 transition-opacity duration-200"
              style={{ opacity: open ? 0 : 1 }}
            />
            <span
              className="absolute left-0 block h-px w-full bg-fg1 transition-transform duration-300 ease-brand"
              style={{
                bottom: 0,
                transform: open ? "translateY(-6px) rotate(-45deg)" : "none",
              }}
            />
          </span>
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        className="fixed inset-0 z-40 lg:hidden"
        style={{
          pointerEvents: open ? "auto" : "none",
          opacity: open ? 1 : 0,
          transition: "opacity 0.4s var(--ease-brand)",
        }}
        aria-hidden={!open}
      >
        <div
          className="absolute inset-0"
          style={{ background: "var(--bg-deep)" }}
        />
        <div className="relative flex h-full flex-col px-[clamp(20px,6vw,80px)] pb-12 pt-28">
          <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
            01 / Menu
          </span>
          <ul className="mt-8 flex flex-col gap-1">
            {LINKS.map((l, i) => (
              <li
                key={l.href}
                className="border-b border-border"
                style={{
                  transform: open ? "translateY(0)" : "translateY(12px)",
                  opacity: open ? 1 : 0,
                  transition: `transform 0.6s var(--ease-brand) ${
                    0.05 + i * 0.04
                  }s, opacity 0.6s var(--ease-brand) ${0.05 + i * 0.04}s`,
                }}
              >
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-5 text-[26px] font-normal tracking-tighter text-fg1"
                >
                  {l.label}
                  <span className="font-mono text-eyebrow text-fg4">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={CTA.href}
            onClick={() => setOpen(false)}
            className="btn-primary mt-10 w-full"
          >
            {CTA.label}
          </Link>
        </div>
      </div>
    </header>
  );
}
