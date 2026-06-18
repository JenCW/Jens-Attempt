"use client";

import { usePathname } from "next/navigation";
import { CONTACT } from "@/lib/contact";

/**
 * BfChrome — the dark-system header + footer shared by the homepage and
 * the inner pages (/services /pricing /about /blog /contact). Lives inside
 * a `.bf-home` wrapper; home.css owns all styling.
 */

// THE wordmark — branded+Flow per the DESIGN SPEC's FINAL WORDMARK CORRECTION:
// Poppins, lowercase b / capital F, weights 300 · 500 (teal +) · 600.
// Construction values live in home.css (.bf-wm). Never redraw, never recolor.
function Wm() {
  return (
    <span className="bf-wm">
      <span className="b">branded</span>
      <span className="p">+</span>
      <span className="f">Flow</span>
    </span>
  );
}

const NAV = [
  { href: "/systems", label: "Systems" },
  { href: "/pricing", label: "Pricing" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/contact", label: "Contact" },
];

export function BfHeader() {
  const pathname = usePathname();
  return (
    <header className="bf-header" id="bf-header">
      <a className="skip-link" href="#top">
        Skip to content
      </a>
      <div className="bf-header-inner">
        <a href="/" aria-label="branded+Flow home">
          <Wm />
        </a>
        <nav className="bf-nav">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <a
                key={item.href}
                href={item.href}
                className={active ? "active" : undefined}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </a>
            );
          })}
          <a href="/book" className="btn primary sm">
            Book a Zoom
          </a>
        </nav>
      </div>
    </header>
  );
}

export function BfFooter() {
  return (
    <footer className="bf-footer">
      <div className="bf-footer-inner">
        <div>
          <a href="/" aria-label="branded+Flow home">
            <Wm />
          </a>
          <p className="footer-tagline">
            A done-for-you AI front office for owner-led service businesses.
            Brand. Automate. Nurture.
          </p>
        </div>
        <div>
          <h5>System</h5>
          <div className="footer-links">
            <a href="/systems">All systems</a>
            <a href="/#systems">Front office</a>
            <a href="/#hub">The Hub</a>
            <a href="/front-office-leak-review">Leak review</a>
          </div>
        </div>
        <div>
          <h5>Company</h5>
          <div className="footer-links">
            <a href="/how-it-works">How it works</a>
            <a href="/for-home-building-businesses">For remodelers</a>
            <a href="/pricing">Pricing</a>
            <a href="/book">Book a Zoom</a>
          </div>
        </div>
        <div>
          <h5>Contact</h5>
          <div className="footer-links">
            <a href="/contact">Contact Jen</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
      </div>
      <div className="footer-legal">
        <span>© 2026 branded+Flow</span>
        <span>Brand. Automate. Nurture.</span>
      </div>
    </footer>
  );
}
