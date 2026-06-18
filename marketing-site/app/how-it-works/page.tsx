import type { Metadata } from "next";

import { PageShell } from "@/components/layout/PageShell";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { ProcessLine } from "@/components/sections/ProcessLine";
import { ProblemLedger } from "@/components/sections/ProblemLedger";
import { CTASection } from "@/components/sections/CTASection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ImageFrame } from "@/components/graphics/ImageFrame";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

export const metadata: Metadata = {
  title: "How It Works — branded+Flow",
  description:
    "A done-for-you front office for residential remodelers. No software to learn, no dashboard to babysit. We build it, install it, and run it for you.",
};

/* HOW IT WORKS — the done-for-you process.
   Lead line: nothing for the owner to learn or operate. We build, install,
   and run the front-office system. Five steps on a vertical progress line,
   a short "what you don't touch" reassurance, then the closing CTA. */

const STEPS = [
  {
    n: "01",
    title: "Front-office leak review",
    body:
      "We start by looking at where the front office is leaking: missed calls, slow replies, leads going cold, a quiet digital presence, no clear view of what is happening. You get a plain read on what is slipping and where. This is also how the work gets scoped, because volume, tools, and gaps differ from one shop to the next.",
  },
  {
    n: "02",
    title: "We build your system",
    body:
      "We build the front office around how your business already runs: the AI receptionist that answers and qualifies, the daily list that pulls comms into one place, the follow-up that replies fast and keeps reaching out, the weekly presence on the platforms that matter, and the Hub that finally shows you everything. You are not assembling anything.",
  },
  {
    n: "03",
    title: "We install it",
    body:
      "We connect it to your phone, your inbox, your calendar, and your accounts, and we set it to handle the work the way you want it handled. You do not configure tools or wire anything together. When it goes live, it is already doing the work.",
  },
  {
    n: "04",
    title: "We run it for you",
    body:
      "This is a managed service, so it stays our job. We keep the receptionist answering, the daily list current, the follow-up going out, and the weekly posts and review replies on track. When something needs to change, we change it. You do not maintain it.",
  },
  {
    n: "05",
    title: "You see everything in the Hub",
    body:
      "One phone-friendly Hub shows the calls, messages, leads, and follow-up in one place, so you finally have a clear view of the front office without sitting in front of a screen. The Hub is where you look, not a tool you have to run.",
  },
];

const NOT_YOURS = [
  {
    label: "No software to learn",
    line:
      "There is nothing for you to set up, log into, or figure out. We build and run the system. You do the work you actually do.",
  },
  {
    label: "No dashboard to babysit",
    line:
      "The Hub is there to show you what is happening, not to give you another screen to manage. Nothing breaks if you do not open it.",
  },
  {
    label: "Built and managed, not bought",
    line:
      "This is not a tool you buy and operate. It is a front office we build, install, and keep running on a managed retainer.",
  },
  {
    label: "One system, all five parts",
    line:
      "Answer, Triage, Follow-up, Visibility, and the Hub come together as one front office. It is never sold piece by piece.",
  },
];

export default function HowItWorksPage() {
  return (
    <PageShell>
      <EditorialHero
        eyebrow="How it works"
        headline="No software to learn. No dashboard to babysit."
        sub="branded+Flow is a done-for-you front office for residential remodelers. We build it, install it, and run it. You keep doing the work, and the part that used to slip gets caught."
        primaryCta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondaryCta={{ label: "See the systems", href: "/systems" }}
      />

      {/* The five steps on a filling progress line. */}
      <ProcessLine
        eyebrow="The process / 01—05"
        heading={
          <>
            We{" "}
            <span data-follow-target className="text-accent-bright">
              build it, install it, and run it
            </span>
            .
          </>
        }
        steps={STEPS}
      />

      {/* Break-rhythm: an editorial plate that says, plainly, this is a service. */}
      <section className="px-[var(--section-pad-x)] pb-[var(--section-pad-y)]">
        <div className="mx-auto grid max-w-content items-center gap-[clamp(32px,5vw,72px)] lg:grid-cols-[1fr_0.85fr]">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              What this is
            </span>
            <p className="mt-6 max-w-narrow text-pull font-light leading-relaxed text-fg2">
              You are doing the work. The front office is where things slip. We
              build and manage the system that catches it, so a missed call, a
              slow reply, or a lead going cold stops being your problem to chase.
            </p>
            <div className="mt-8 flex items-center gap-3 text-fg4">
              <EditorialMarks variant="ticks" />
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                Managed service, not a tool
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <ImageFrame
              ratio="4/5"
              caption="Built · installed · run by branded+Flow"
            />
          </ScrollReveal>
        </div>
      </section>

      {/* What stays off the owner's plate. */}
      <ProblemLedger
        eyebrow="What you do not touch"
        heading="The work stays ours."
        items={NOT_YOURS}
      />

      <CTASection
        heading="Start with a look at where the front office is leaking."
        body="No prices to weigh yet. We scope the work after we see your calls, your replies, your follow-up, and your presence, because every shop leaks in a different place."
        cta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondary={{ label: "Talk to us first", href: "/contact" }}
      />
    </PageShell>
  );
}
