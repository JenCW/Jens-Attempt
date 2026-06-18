import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: `${CONTACT.firstName} ${CONTACT.lastName} — ${CONTACT.title} · ${CONTACT.org}`,
  description:
    "Save my contact, or book a call. branded+Flow builds and runs a 24/7 AI front office for residential remodelers.",
};

export default function DigitalCardPage() {
  return (
    <PageShell>
      <section className="px-[var(--section-pad-x)] pb-[clamp(80px,10vw,140px)] pt-[clamp(140px,16vw,220px)]">
        <div className="mx-auto max-w-narrow">
          {/* Eyebrow */}
          <ScrollReveal>
            <div className="flex items-center gap-4">
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                Digital card
              </span>
              <span className="h-px flex-1 bg-border" />
              <EditorialMarks variant="coords" className="text-fg4" />
            </div>
          </ScrollReveal>

          {/* Name + role */}
          <ScrollReveal delay={0.05}>
            <h1 className="mt-[clamp(28px,4vw,48px)] text-h1 font-normal leading-[1.02] tracking-tighter text-fg1">
              {CONTACT.firstName}{" "}
              <span data-follow-target className="text-fg1">
                {CONTACT.lastName}
              </span>
            </h1>
            <p className="mt-5 font-mono text-label uppercase tracking-mono text-accent-bright">
              {CONTACT.title} &middot; {CONTACT.org}
            </p>
          </ScrollReveal>

          {/* CTAs — primary: save contact, secondary: book a call */}
          <ScrollReveal delay={0.1}>
            <div className="mt-[clamp(40px,5vw,56px)] flex flex-col gap-4 sm:flex-row sm:items-center">
              <a href="/api/vcard" download className="btn-primary">
                Save my contact
              </a>
              <Link href="/book" className="btn-ghost">
                Book a call
              </Link>
            </div>
          </ScrollReveal>

          {/* Contact rows */}
          <ScrollReveal delay={0.15}>
            <div className="mt-[clamp(56px,7vw,80px)] grid grid-cols-1 gap-x-[clamp(32px,4vw,56px)] gap-y-[clamp(28px,3.5vw,40px)] border-t border-border pt-[clamp(36px,4.5vw,52px)] sm:grid-cols-2">
              <Row label="Office" href={`tel:${CONTACT.officePhone}`}>
                {CONTACT.officePhoneDisplay}
              </Row>
              <Row label="Direct" href={`tel:${CONTACT.directPhone}`}>
                {CONTACT.directPhoneDisplay}
              </Row>
              <Row label="Email" href={`mailto:${CONTACT.email}`}>
                {CONTACT.email}
              </Row>
              <Row label="Web" href={CONTACT.website}>
                {CONTACT.websiteDisplay}
              </Row>
            </div>
          </ScrollReveal>

          {/* What I do */}
          <ScrollReveal delay={0.2}>
            <div className="mt-[clamp(56px,7vw,80px)] border-t border-border pt-[clamp(36px,4.5vw,52px)]">
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                What I do
              </span>
              <p className="mt-6 max-w-[60ch] text-pull font-light leading-snug text-fg2">
                branded+Flow builds and runs a 24/7 AI front office for{" "}
                <span className="text-accent-bright">residential remodelers</span>{" "}
                — one bundle that answers every call, sorts the daily comms,
                follows up on leads, keeps the digital presence alive, and puts
                it all in one place the owner can see.
              </p>
              <p className="mt-6 max-w-[60ch] text-body font-light leading-relaxed text-fg2">
                You are doing the work. The front office is where things slip. We
                build and manage the system that catches it.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PageShell>
  );
}

function Row({
  label,
  href,
  children,
}: {
  label: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
        {label}
      </p>
      <Link
        href={href}
        className="mt-2 inline-block text-h4 font-light tracking-tight text-fg1 transition-colors duration-500 ease-brand hover:text-accent-bright"
      >
        {children}
      </Link>
    </div>
  );
}
