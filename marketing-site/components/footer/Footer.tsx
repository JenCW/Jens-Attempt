import Link from "next/link";
import { CONTACT } from "@/lib/contact";

function Wordmark() {
  return (
    <span className="wordmark text-[22px]">
      branded<span className="t-plus">+</span>Flow
    </span>
  );
}

/* Column shapes ── keep link sets local so pages stay decoupled. */
const SYSTEMS: Array<{ label: string; href: string }> = [
  { label: "Answer", href: "/systems#answer" },
  { label: "Triage", href: "/systems#triage" },
  { label: "Follow-up", href: "/systems#follow-up" },
  { label: "Visibility", href: "/systems#visibility" },
  { label: "The Hub", href: "/systems#the-hub" },
];

const COMPANY: Array<{ label: string; href: string }> = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

const START: Array<{ label: string; href: string }> = [
  { label: "Leak Review", href: "/front-office-leak-review" },
  { label: "Book a Call", href: "/book" },
];

function Column({
  title,
  links,
}: {
  title: string;
  links: Array<{ label: string; href: string }>;
}) {
  return (
    <div>
      <h3 className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
        {title}
      </h3>
      <ul className="mt-5 flex flex-col gap-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-[15px] font-light text-fg3 transition-colors duration-300 hover:text-accent-bright"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{ background: "var(--footer-bg)" }}
      className="border-t border-border"
    >
      <div className="mx-auto max-w-wide px-[clamp(32px,6vw,80px)] py-[clamp(72px,9vw,120px)]">
        {/* Top — wordmark + the one plain line */}
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-[34ch]">
            <Wordmark />
            <p className="mt-5 text-[16px] font-light leading-relaxed text-fg2">
              You are doing the work. The front office is where things slip. We
              build and run the system that catches it.
            </p>
            <p className="mt-6 font-mono text-eyebrow uppercase tracking-mono text-fg4">
              {CONTACT.replyTime}
            </p>
          </div>

          <Column title="The Systems" links={SYSTEMS} />
          <Column title="Company" links={COMPANY} />
          <Column title="Start" links={START} />
        </div>

        {/* Hairline */}
        <div className="my-[clamp(48px,6vw,72px)] h-px w-full bg-border" />

        {/* Contact line */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
              Contact
            </span>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[15px] font-light text-fg3">
              <a
                href={`mailto:${CONTACT.email}`}
                className="transition-colors duration-300 hover:text-accent-bright"
              >
                {CONTACT.email}
              </a>
              <a
                href={`tel:${CONTACT.officePhone}`}
                className="transition-colors duration-300 hover:text-accent-bright"
              >
                {CONTACT.officePhoneDisplay}
              </a>
              <a
                href={`tel:${CONTACT.directPhone}`}
                className="transition-colors duration-300 hover:text-accent-bright"
              >
                {CONTACT.directPhoneDisplay}
              </a>
              <a
                href={CONTACT.website}
                className="transition-colors duration-300 hover:text-accent-bright"
              >
                {CONTACT.websiteDisplay}
              </a>
            </div>
          </div>

          <p className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
            © {year} {CONTACT.org} — Irvine, CA ·{" "}
            <Link
              href="/privacy"
              className="transition-colors duration-300 hover:text-fg3"
            >
              Privacy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
