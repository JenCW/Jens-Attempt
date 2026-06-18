import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { ProcessLine } from "@/components/sections/ProcessLine";
import { CTASection } from "@/components/sections/CTASection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach branded+Flow. We build and run a 24/7 AI front office for residential remodelers. Email, call, or book a time to talk.",
};

/* CONTACT — a calm, minimal-motion conversion page.

   Hero intro, a contact ledger pulled from @/lib/contact, who this is for
   (residential remodelers), and a plain "what happens next" process. One teal
   moment per section. Primary path is the leak review; the book-a-call and
   direct channels are the alternates. No prices, no fake proof. */

const CHANNELS: Array<{ n: string; label: string; value: string; href: string }> = [
  { n: "01", label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  {
    n: "02",
    label: "Office",
    value: CONTACT.officePhoneDisplay,
    href: `tel:${CONTACT.officePhone}`,
  },
  {
    n: "03",
    label: "Direct",
    value: CONTACT.directPhoneDisplay,
    href: `tel:${CONTACT.directPhone}`,
  },
  {
    n: "04",
    label: "On the web",
    value: CONTACT.websiteDisplay,
    href: CONTACT.website,
  },
];

const ADDRESS_LINES = [
  CONTACT.address.street,
  `${CONTACT.address.city}, ${CONTACT.address.region} ${CONTACT.address.postal}`,
  CONTACT.address.country,
];

const NEXT_STEPS: Array<{ n: string; title: string; body: string }> = [
  {
    n: "01",
    title: "You reach out",
    body: "Email, call, or book a time. Tell us where things slip in your front office — missed calls, slow follow-up, comms piling up, a dead online presence, no clear view of what's happening.",
  },
  {
    n: "02",
    title: "We run a front-office leak review",
    body: "A short look at where calls, inquiries, and follow-up are leaking today, and what it's costing you in booked jobs. No charge, no slides.",
  },
  {
    n: "03",
    title: "We scope and price it",
    body: "Once we see your volume, tools, and gaps, we put real numbers on it. Pricing comes after the review because every front office is different.",
  },
  {
    n: "04",
    title: "We build it, install it, and run it",
    body: "If it's a fit, branded+Flow builds the full system, installs it, and runs it for you. You keep doing the work. The front office stops slipping.",
  },
];

export default function ContactPage() {
  return (
    <PageShell>
      <EditorialHero
        eyebrow="Contact"
        headline={
          <>
            Tell us where the{" "}
            <span data-follow-target className="text-accent-bright">
              front office slips
            </span>
            .
          </>
        }
        sub="You are doing the work. The front office is where things slip — calls, follow-up, comms, your online presence, plain visibility. Reach out and we'll show you where, then build and run the system that catches it."
        primaryCta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondaryCta={{ label: "Book a Call", href: "/book" }}
      />

      {/* Contact ledger — real channels + address, pulled from CONTACT. */}
      <section className="px-[var(--section-pad-x)] pb-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              Reach us
            </span>
            <h2 className="mt-5 max-w-[18ch] text-h2 font-normal tracking-tighter text-fg1">
              A real person answers.
            </h2>
          </ScrollReveal>

          <div className="mt-[clamp(48px,7vw,88px)] grid grid-cols-1 gap-x-[clamp(40px,6vw,80px)] gap-y-[clamp(40px,6vw,72px)] md:grid-cols-[1.4fr_1fr]">
            {/* Channels as an editorial ledger */}
            <ul className="border-t border-border">
              {CHANNELS.map((c, i) => {
                const external = c.href.startsWith("http");
                return (
                  <li key={c.label} className="border-b border-border">
                    <ScrollReveal delay={i * 0.05}>
                      <a
                        href={c.href}
                        {...(external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="group flex items-baseline gap-[clamp(16px,3vw,40px)] py-[clamp(20px,2.4vw,30px)]"
                      >
                        <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
                          {c.n}
                        </span>
                        <span className="w-[clamp(72px,10vw,140px)] shrink-0 font-mono text-label uppercase tracking-mono text-fg3">
                          {c.label}
                        </span>
                        <span className="text-pull font-light tracking-tight text-fg1 transition-colors duration-500 ease-brand group-hover:text-accent-bright">
                          {c.value}
                        </span>
                      </a>
                    </ScrollReveal>
                  </li>
                );
              })}
            </ul>

            {/* Address + reply time plate */}
            <ScrollReveal delay={0.1}>
              <div
                className="relative h-full border border-border bg-bg-elevated px-[clamp(24px,3vw,40px)] py-[clamp(28px,3.5vw,44px)]"
                style={{ borderRadius: 2 }}
              >
                <span className="pointer-events-none absolute right-[clamp(16px,2vw,28px)] top-[clamp(16px,2vw,28px)] text-fg4">
                  <EditorialMarks variant="coords" />
                </span>

                <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                  Office
                </span>
                <address className="mt-5 not-italic">
                  {ADDRESS_LINES.map((line) => (
                    <span
                      key={line}
                      className="block text-body font-light leading-relaxed text-fg2"
                    >
                      {line}
                    </span>
                  ))}
                </address>

                <span className="mt-8 block h-px w-full bg-border" aria-hidden="true" />

                <p className="mt-6 text-body font-light leading-relaxed text-fg2">
                  {CONTACT.replyTime}
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Book-a-call line under the ledger. */}
          <ScrollReveal delay={0.05}>
            <p className="mt-[clamp(40px,5vw,64px)] max-w-narrow text-body font-light leading-relaxed text-fg2">
              Want a set time?{" "}
              <Link
                href="/book"
                className="border-b border-accent-border pb-0.5 text-fg1 transition-colors duration-500 ease-brand hover:text-accent-bright"
              >
                Book a call
              </Link>{" "}
              and tell us what&rsquo;s breaking. Thirty minutes, no homework.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Who this is for — keep the ICP honest. */}
      <section className="px-[var(--section-pad-x)] pb-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <span className="block h-px w-full bg-border" aria-hidden="true" />
          <div className="grid grid-cols-1 gap-x-[clamp(40px,6vw,80px)] gap-y-8 pt-[clamp(40px,5vw,64px)] md:grid-cols-[1fr_1.4fr]">
            <ScrollReveal>
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                Who this is for
              </span>
            </ScrollReveal>
            <ScrollReveal delay={0.08}>
              <p className="text-pull font-light leading-snug text-fg2">
                Small, owner-led{" "}
                <span className="text-accent-bright">residential remodelers</span> —
                kitchen and bath, design-build, the firms where the owner is still
                the one answering, sorting, and following up. If that&rsquo;s you,
                we should talk.
              </p>
              <p className="mt-6 max-w-narrow text-body font-light leading-relaxed text-fg2">
                Not enterprise. Not a tool you buy and run yourself. branded+Flow
                builds the system, installs it, and runs it for you.
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* What happens next — the done-for-you path. */}
      <ProcessLine
        eyebrow="What happens next"
        heading="From first message to a system that runs."
        steps={NEXT_STEPS}
      />

      <CTASection
        heading="Start with the leak review."
        body="See where your front office is losing calls and follow-up before you decide anything. No charge, no pressure."
        cta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondary={{ label: "Book a Call", href: "/book" }}
      />
    </PageShell>
  );
}
