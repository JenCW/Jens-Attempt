import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { MotionTextReveal } from "@/components/motion/MotionTextReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Book a call",
  description:
    "Thirty minutes. You tell us what is slipping in the front office. We tell you what the system will and will not catch.",
};

export default function BookPage() {
  return (
    <PageShell>
      <section className="px-[clamp(32px,6vw,80px)] pt-[clamp(140px,16vw,200px)] pb-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-content">
          <div className="mb-8 flex items-center gap-3 font-mono text-eyebrow uppercase tracking-mono text-fg3">
            <EditorialMarks variant="plus" className="h-3 w-3 text-accent" />
            <span>Book a call</span>
          </div>

          <MotionTextReveal
            as="h1"
            text="Thirty minutes. We map where the front office leaks."
            className="max-w-[18ch] font-display font-light leading-[1.04] tracking-tightest text-h1 text-fg1"
          />

          <ScrollReveal delay={0.15}>
            <p
              data-follow-target
              className="mt-10 max-w-narrow font-light text-body text-fg2"
            >
              You tell us what is slipping in the front office. We tell you{" "}
              <span className="text-accent-bright">
                what the system will and will not catch
              </span>
              . No slides. No pressure. No homework before the call.
            </p>
          </ScrollReveal>

          {/* Secondary CTA — save Jen's contact info as a vCard.
              Lets people who scanned the printed-card QR also grab her info,
              not just book a call. */}
          <ScrollReveal delay={0.25}>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="/api/vcard"
                download
                className="inline-flex items-center gap-2 border-b border-accent-border pb-1 font-mono text-label uppercase tracking-mono text-fg1 transition-colors hover:text-accent-bright"
              >
                <span aria-hidden>↓</span> Save my contact
              </a>
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                Adds Jen straight to your phone&rsquo;s contacts
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Cal.com embed — lives on Jen's existing booking page */}
      <section className="border-y border-border bg-bg-deep">
        <div className="mx-auto max-w-content px-[clamp(32px,6vw,80px)] py-[clamp(48px,6vw,72px)]">
          <iframe
            title="Book a call with branded+Flow"
            src={CONTACT.calUrl}
            loading="lazy"
            className="block h-[min(860px,calc(100svh_-_120px))] w-full rounded-sm border border-border bg-bg-elevated sm:h-[820px] md:h-[860px]"
          />
          <p className="mt-5 font-mono text-eyebrow uppercase tracking-mono text-fg3">
            Trouble loading?{" "}
            <Link
              href={CONTACT.calUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-b border-accent-border text-fg1 transition-colors hover:text-accent-bright"
            >
              Open the booking page
            </Link>{" "}
            or email{" "}
            <Link
              href={`mailto:${CONTACT.email}`}
              className="border-b border-accent-border text-fg1 transition-colors hover:text-accent-bright"
            >
              {CONTACT.email}
            </Link>
          </p>
        </div>
      </section>

      <section className="px-[clamp(32px,6vw,80px)] py-[clamp(120px,14vw,200px)]">
        <div className="mx-auto max-w-content">
          <div className="grid grid-cols-1 gap-x-12 gap-y-12 border-t border-border-strong pt-12 sm:grid-cols-3">
            {[
              {
                n: "01",
                label: "What to bring",
                body: "The calls you keep missing. A recent inquiry that went cold. Where the front-office work is piling up on you.",
              },
              {
                n: "02",
                label: "What we cover",
                body: "Where things slip today, what the five systems would catch, and what we would not touch.",
              },
              {
                n: "03",
                label: "What is next",
                body: "If it fits, a front-office leak review to scope it. If it does not, we tell you straight.",
              },
            ].map((x) => (
              <ScrollReveal key={x.label} delay={0.05}>
                <div>
                  <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
                    {x.n}
                  </span>
                  <p className="mt-3 mb-3 font-mono text-label uppercase tracking-mono text-accent">
                    {x.label}
                  </p>
                  <p className="font-light text-body text-fg2">{x.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
