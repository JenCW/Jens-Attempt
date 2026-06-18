import type { Metadata } from "next";

import { PageShell } from "@/components/layout/PageShell";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { ProblemLedger } from "@/components/sections/ProblemLedger";
import { SystemsGrid } from "@/components/sections/SystemsGrid";
import { ProcessLine } from "@/components/sections/ProcessLine";
import { CTASection } from "@/components/sections/CTASection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { FrameReveal } from "@/components/motion/FrameReveal";
import { ImageFrame } from "@/components/graphics/ImageFrame";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

export const metadata: Metadata = {
  title: "For remodelers",
  description:
    "You are on the job. The phone keeps ringing, leads go cold, and the posting never happens. branded+Flow builds and runs the front office that catches all of it.",
};

/* For Home-Building Businesses — the page that makes the owner feel seen.

   ICP: residential remodelers, small owner-led firms (kitchen & bath,
   design-build). The arc: name their day back to them (hero + "your day"
   ledger), show what we put around them (the five systems), show how the
   done-for-you build works, then ask for the leak review. No prices, no
   fake proof, custom builders are not the focus. */

// The five systems — built and run by branded+Flow, always sold together.
const SYSTEMS = [
  {
    index: "01",
    name: "Answer",
    job: "Never miss a call",
    problem:
      "You can't pick up with a saw running. New callers hang up and dial the next remodeler on their list.",
    catches: [
      "Every call answered, day or night",
      "New prospects qualified and booked",
      "Existing-customer, sub, and vendor calls captured for you",
    ],
    change:
      "Calls get answered and logged to the Hub. You decide who to call back, instead of finding out a job walked.",
  },
  {
    index: "02",
    name: "Triage",
    job: "One daily list",
    problem:
      "Email, voicemail, and texts pile up across three places. The thing that mattered gets buried under the thing that was loud.",
    catches: [
      "Email, voicemail, and your owned-lead texts in one place",
      "A prioritized list, ranked for the day",
      "Calendar and reminders kept straight",
    ],
    change:
      "You open one list in the morning and know what actually needs you, before you ever pick up a tool.",
  },
  {
    index: "03",
    name: "Follow-up",
    job: "No lead goes cold",
    problem:
      "A good lead came in Tuesday. By the time you're off the site to reply, they've already hired someone faster.",
    catches: [
      "Instant reply the moment a lead comes in",
      "A multi-touch nurture that keeps going",
      "Your CRM updated automatically",
    ],
    change:
      "Leads get a fast, steady follow-up without you doing it from the truck. The records stay current on their own.",
  },
  {
    index: "04",
    name: "Visibility",
    job: "Look like you're working",
    problem:
      "Your last post was months ago and your Google profile is half empty. Homeowners checking you out can't tell you're busy and good.",
    catches: [
      "A monthly plan plus one post a week on the top four platforms",
      "Google Business Profile posts kept fresh",
      "Reviews replied to",
    ],
    change:
      "Your presence looks active and legitimate. This keeps you looking alive online; it is not lead-gen.",
  },
  {
    index: "05",
    name: "The Hub",
    job: "See everything",
    problem:
      "What got answered, what's waiting, what got followed up. Right now it lives in your head and your texts.",
    catches: [
      "Calls, messages, and follow-ups in one view",
      "Built for your phone, so it's with you on the site",
      "The whole front office, finally in one place",
    ],
    change:
      "You open your phone and see exactly where things stand. Nothing important is hiding anymore.",
  },
];

// The owner's day — the front-office leaks, in their own terms.
const YOUR_DAY = [
  {
    label: "You're on the site",
    line: "Hands full, demo dust everywhere. The phone is in the truck and it's ringing again.",
  },
  {
    label: "A new caller gives up",
    line: "They wanted a kitchen quote. No answer, so they call the next remodeler. You never know they called.",
  },
  {
    label: "The inbox piles up",
    line: "Voicemails, texts, and email across three places. By evening you can't tell what's urgent from what's noise.",
  },
  {
    label: "A good lead goes cold",
    line: "The one from Tuesday wanted to move fast. You meant to reply. By the weekend they've signed with someone else.",
  },
  {
    label: "Nothing gets posted",
    line: "You haven't posted in months and the Google profile is stale. People checking you out can't see that you're any good.",
  },
  {
    label: "No one can see it all",
    line: "Everything that happened today lives in your head. Tomorrow you start over, guessing what slipped.",
  },
];

// The done-for-you build — branded+Flow builds it, installs it, runs it.
const PROCESS = [
  {
    n: "01",
    title: "The front-office leak review",
    body: "We sit with you and map where calls, leads, and replies are slipping right now. You see the leaks in plain numbers, no pitch deck.",
  },
  {
    n: "02",
    title: "We build it around your shop",
    body: "We scope and build the five systems to fit how you actually run, then install them on your numbers, inbox, calendar, and profiles. You don't set anything up.",
  },
  {
    n: "03",
    title: "We run it, every day",
    body: "This is done-for-you and managed. We answer, sort, follow up, and keep your presence alive. You get one place to see it all and stay the owner who decides.",
  },
];

export default function ForRemodelersPage() {
  return (
    <PageShell>
      <EditorialHero
        eyebrow="For residential remodelers"
        headline={
          <>
            You&rsquo;re doing the work. The{" "}
            <span
              data-follow-target
              className="text-accent-bright"
            >
              front office
            </span>{" "}
            is where it slips.
          </>
        }
        sub="Small, owner-led remodeling shops. Kitchen and bath, design-build. You're on the job all day, so the calls, the replies, and the posting fall to whoever has a free minute. branded+Flow builds and runs the front office that catches it."
        primaryCta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondaryCta={{ label: "See the systems", href: "/systems" }}
      />

      {/* Your day — the leaks named back to the owner. */}
      <ProblemLedger
        eyebrow="A day on the job"
        heading="Sound like your week?"
        items={YOUR_DAY}
      />

      {/* What we put around them — an editorial plate breaking the rhythm,
          then the five systems. */}
      <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <div className="grid grid-cols-1 gap-[clamp(40px,6vw,80px)] lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                What we put around you
              </span>
              <h2 className="mt-5 max-w-[18ch] text-h2 font-normal tracking-tighter text-fg1">
                One front office. Five systems. We run all of it.
              </h2>
              <p className="mt-6 max-w-narrow text-body font-light leading-relaxed text-fg2">
                Not software you have to learn. Not a marketing agency on
                retainer. One done-for-you front office that answers, sorts,
                follows up, and keeps you visible, with one place to see it all.
                Someone still has to answer, sort, and follow up. From day one,
                that&rsquo;s us.
              </p>
            </div>

            <FrameReveal>
              <ImageFrame
                ratio="4/5"
                caption="The front office / built + run by branded+Flow"
              />
            </FrameReveal>
          </div>

          <div className="mt-[clamp(56px,8vw,96px)]">
            <SystemsGrid systems={SYSTEMS} />
          </div>

          {/* What it doesn't do — said plainly, so the owner trusts it. */}
          <ScrollReveal className="mt-[clamp(48px,6vw,80px)]">
            <div
              className="relative border border-border bg-bg-deep p-[clamp(24px,3vw,44px)]"
              style={{ borderRadius: 2 }}
            >
              <span className="pointer-events-none absolute right-[clamp(16px,2vw,28px)] top-[clamp(16px,2vw,28px)] text-fg4">
                <EditorialMarks variant="bracket" />
              </span>
              <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
                What it does not do
              </span>
              <p className="mt-4 max-w-[60ch] text-body font-light leading-relaxed text-fg2">
                It won&rsquo;t resolve project status, handle sub or vendor
                payments, quote money on a call, write proposals, or
                cold-contact homeowners. Existing-customer, sub, and vendor
                calls get answered and captured for you, not resolved. You stay
                the one who decides.
              </p>
              <p className="mt-4 max-w-[60ch] text-[15px] font-light leading-relaxed text-fg3">
                Add-on, not a sixth system: landing-page builds and website
                updates, if you want them.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* How the done-for-you build works. */}
      <ProcessLine
        eyebrow="How it works"
        heading="We build it, install it, and run it."
        steps={PROCESS}
      />

      <CTASection
        heading="Start with a front-office leak review."
        body="Thirty minutes. We map where calls, leads, and replies are slipping right now, in plain numbers. Pricing gets scoped after, because your volume and gaps are yours. No prices guessed before we look."
        cta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondary={{ label: "Book a call", href: "/contact" }}
      />
    </PageShell>
  );
}
