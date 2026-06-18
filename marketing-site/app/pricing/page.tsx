import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { ProcessLine } from "@/components/sections/ProcessLine";
import { ProblemLedger } from "@/components/sections/ProblemLedger";
import { CTASection } from "@/components/sections/CTASection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { MotionTextReveal } from "@/components/motion/MotionTextReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

export const metadata: Metadata = {
  title: "Pricing — branded+Flow",
  description:
    "Pricing is scoped after your front-office leak review, because your call volume, current tools, and gaps decide the work. One managed front office. No tiers, no setup fees quoted upfront.",
};

/* The full managed front office — what every engagement includes.
   These are the five systems, sold together, built and run by branded+Flow. */
const INCLUDED: Array<{ index: string; name: string; line: string }> = [
  {
    index: "01",
    name: "Answer",
    line: "An AI phone receptionist answers every call, qualifies new prospects, books, takes detailed messages, and posts it all to the Hub.",
  },
  {
    index: "02",
    name: "Triage",
    line: "Email, voicemail, and your owned-lead texts pulled into one prioritized daily list, with calendar and reminders alongside it.",
  },
  {
    index: "03",
    name: "Follow-up",
    line: "Instant reply to new leads, multi-touch nurture so jobs do not go cold, and CRM records updated for you.",
  },
  {
    index: "04",
    name: "Visibility",
    line: "Monthly strategy, one post a week on the top four platforms, plus Google Business Profile posts and review replies. Presence, not lead-gen.",
  },
  {
    index: "05",
    name: "The Hub",
    line: "One responsive, phone-accessible place where you finally see calls, messages, leads, and follow-up in one view.",
  },
];

/* The done-for-you arrangement — we build it, install it, run it. */
const HOW: Array<{ n: string; title: string; body: string }> = [
  {
    n: "Built",
    title: "We build the system",
    body: "We set up the receptionist, the daily triage, the follow-up, and the Hub around how your firm actually answers, sorts, and follows up. Nothing for you to assemble.",
  },
  {
    n: "Installed",
    title: "We install it for you",
    body: "We connect it to your phone, your inbox, and your tools, then test it on real calls and messages before it goes live. You are not learning software.",
  },
  {
    n: "Run",
    title: "We run it every day",
    body: "branded+Flow keeps it answering, sorting, and following up on a managed retainer. Someone still has to do the front-office work — that someone is us.",
  },
];

/* The honest boundary — what the managed front office does not do. */
const NOT_INCLUDED: Array<{ label: string; line: string }> = [
  {
    label: "Project status",
    line: "It does not resolve where a job stands. Existing-customer, sub, and vendor calls are answered and captured for you, not resolved on the call.",
  },
  {
    label: "Vendor & sub payments",
    line: "It does not handle paying your vendors or subs. Those calls are taken and passed to you.",
  },
  {
    label: "Money on calls",
    line: "It does not quote price or numbers to a homeowner on a call. Pricing conversations stay with you.",
  },
  {
    label: "Proposals",
    line: "It does not write or generate proposals. It books and qualifies so you walk into the proposal warm.",
  },
  {
    label: "Cold outreach",
    line: "It does not cold-contact homeowners. It works the inquiries and leads you already own.",
  },
];

export default function PricingPage() {
  return (
    <PageShell>
      <EditorialHero
        eyebrow="Pricing"
        headline={
          <>
            <MotionTextReveal text="Your price is scoped after we see" as="span" />{" "}
            <span data-follow-target className="text-accent-bright">
              where things slip
            </span>
            <span className="text-accent-bright">.</span>
          </>
        }
        sub="There are no tiers and no menu. There is one managed front office — built, installed, and run by us. What it costs depends on your call volume, the tools you already have, the gaps in how you answer and follow up, and what it takes to set up. We scope that after the front-office leak review, not before."
        primaryCta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondaryCta={{ label: "See the systems", href: "/systems" }}
      />

      {/* Why no number on this page — the plain reason, stated once. */}
      <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
        <div className="mx-auto grid max-w-content gap-[clamp(40px,6vw,96px)] lg:grid-cols-[0.9fr_1.1fr]">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              Why no number here
            </span>
            <h2 className="mt-5 max-w-[16ch] text-h2 font-normal tracking-tighter text-fg1">
              <MotionTextReveal text="One price would be a guess." as="span" />
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="flex flex-col gap-6">
              <p className="text-pull font-light leading-relaxed text-fg2">
                A firm taking thirty calls a week is not the same job as one
                taking a hundred. A clean inbox is not the same job as a
                three-year backlog of stale leads.
              </p>
              <p className="text-body font-light leading-relaxed text-fg2">
                So we look first. The front-office leak review walks through how
                calls get answered, how messages get sorted, how leads get
                followed up, and where your presence stands. Then we scope the
                build and the monthly retainer to what your firm actually needs.
                You get a real number, not a sticker.
              </p>
              <span className="text-fg4" aria-hidden="true">
                <EditorialMarks variant="ticks" />
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* What every engagement includes — the full five-pillar front office. */}
      <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              What is included
            </span>
            <h2 className="mt-5 max-w-[22ch] text-h2 font-normal tracking-tighter text-fg1">
              <MotionTextReveal
                text="The full front office. Every part, from day one."
                as="span"
              />
            </h2>
            <p className="mt-6 max-w-narrow text-body font-light leading-relaxed text-fg2">
              You do not buy pieces. Every engagement is the complete managed
              front office — all five systems, working together, built and run
              by us. There is no stripped-down version and no pilot.
            </p>
          </ScrollReveal>

          <ul className="mt-[clamp(48px,7vw,88px)]">
            {INCLUDED.map((item, i) => (
              <li key={item.index}>
                {i === 0 ? (
                  <span
                    aria-hidden="true"
                    className="block h-px w-full bg-border"
                  />
                ) : null}
                <ScrollReveal delay={(i % 2) * 0.06}>
                  <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 py-[clamp(24px,3vw,40px)] md:grid-cols-[3rem_16ch_1fr]">
                    <span className="font-mono text-eyebrow uppercase tracking-mono text-accent">
                      {item.index}
                    </span>
                    <span className="text-h4 font-normal tracking-tight text-fg1">
                      {item.name}
                    </span>
                    <span className="col-span-2 text-body font-light leading-relaxed text-fg2 md:col-span-1">
                      {item.line}
                    </span>
                  </div>
                </ScrollReveal>
                <span
                  aria-hidden="true"
                  className="block h-px w-full bg-border"
                />
              </li>
            ))}
          </ul>

          {/* Add-on — labelled clearly, never a sixth pillar. */}
          <ScrollReveal delay={0.1}>
            <div
              className="mt-[clamp(40px,5vw,64px)] border border-border bg-bg-elevated p-[clamp(24px,3vw,40px)]"
              style={{ borderRadius: 2 }}
            >
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
                Optional add-on
              </span>
              <p className="mt-3 max-w-narrow text-body font-light leading-relaxed text-fg2">
                Landing-page creation and website updates can be added on top of
                the managed front office. It is an add-on, scoped separately —
                not part of the five systems.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* The done-for-you arrangement — built, installed, run. */}
      <ProcessLine
        eyebrow="What you are paying for"
        heading="A service, not software you have to run."
        steps={HOW}
      />

      {/* The honest boundary — what it does not do. */}
      <ProblemLedger
        eyebrow="What is not included"
        heading="Where the line sits."
        items={NOT_INCLUDED}
      />

      <CTASection
        heading="See where it slips, then get a real number."
        body="The front-office leak review is the first step. We walk through how your calls, messages, leads, and presence are handled today, show you where things fall through, and scope the work from there."
        cta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondary={{ label: "How it works", href: "/how-it-works" }}
      />
    </PageShell>
  );
}
