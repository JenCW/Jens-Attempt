import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { SystemsGrid } from "@/components/sections/SystemsGrid";
import { CTASection } from "@/components/sections/CTASection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { FrameReveal } from "@/components/motion/FrameReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";

export const metadata: Metadata = {
  title: "The Systems — branded+Flow",
  description:
    "The five systems that run a remodeler's front office: answer every call, sort the day, follow up on every lead, keep the digital presence alive, and put it all in one place the owner can see.",
};

/* The five systems. branded+Flow builds, installs, and runs all of it — sold
   as one bundle, never piecemeal. Each plate names one job, the plain-language
   problem, what it catches, and what changes for the owner. */
const SYSTEMS = [
  {
    index: "01",
    name: "Answer",
    job: "AI phone receptionist",
    problem:
      "When you are on a roof or under a sink, the phone still rings. A homeowner who gets voicemail calls the next remodeler on the list. Missed calls are missed jobs.",
    catches: [
      "Every call, answered around the clock",
      "New prospects qualified and booked",
      "Existing-customer, sub, and vendor calls captured as detailed messages",
    ],
    change:
      "Every caller reaches a real, helpful front office. New work gets booked. The rest lands on your Hub as a clear message — so nothing dies in voicemail.",
  },
  {
    index: "02",
    name: "Triage",
    job: "Daily comms, one list",
    problem:
      "Email, voicemail, and texts from your own leads pile up across three places. The important one gets buried under the noise, and you find it three days late.",
    catches: [
      "Email, voicemail, and owned-lead texts pulled into one place",
      "The day sorted by what actually matters first",
      "Calendar items and reminders so nothing slips",
    ],
    change:
      "You open one prioritized list instead of digging through four inboxes. You know what needs you today before you pick up a tool.",
  },
  {
    index: "03",
    name: "Follow-up",
    job: "Speed-to-lead and nurture",
    problem:
      "A lead comes in and sits. By the time you reply that night, they have already booked someone who answered in five minutes. Slow follow-up loses deals you already paid to get.",
    catches: [
      "Instant first reply the moment a lead comes in",
      "Multi-touch nurture so warm leads stay warm",
      "CRM updated automatically as the conversation moves",
    ],
    change:
      "Leads get answered fast and stay followed up — without you remembering to do it. Fewer estimates go cold, and your records stay current on their own.",
  },
  {
    index: "04",
    name: "Visibility",
    job: "Digital presence, kept alive",
    problem:
      "A homeowner checks you out before they call. A dead profile and a last post from two years ago makes a real business look closed. Presence, not lead-gen — but it is the proof you exist.",
    catches: [
      "A monthly plan plus one post a week across the top four platforms",
      "Google Business Profile posts kept current",
      "Reviews replied to, so your profile reads as a live business",
    ],
    change:
      "When someone looks you up, they find a business that is clearly active and worth calling. The presence stays handled instead of sliding to the bottom of your list.",
  },
  {
    index: "05",
    name: "The Hub",
    job: "One place to see it all",
    problem:
      "Calls, messages, leads, and follow-ups live in different apps and in your head. You are running blind on the one thing that is yours to run — the front office.",
    catches: [
      "Every call, message, and lead in one responsive view",
      "Reachable from your phone, on the job or at the truck",
      "The whole front office in front of you, not scattered",
    ],
    change:
      "You finally see everything in one place. No guessing what got missed, who got called back, or where a lead stands.",
  },
];

export default function SystemsPage() {
  return (
    <PageShell>
      <EditorialHero
        eyebrow="The Systems / 01—05"
        headline={
          <>
            Five systems that run your{" "}
            <span data-follow-target className="text-accent-bright">
              front office
            </span>
            .
          </>
        }
        sub="You are doing the work. The front office is where things slip — calls, replies, follow-up, presence, and seeing it all. We build, install, and run the system that catches it. Always together, never one piece at a time."
        primaryCta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondaryCta={{ label: "How It Works", href: "/how-it-works" }}
      />

      {/* Framing line before the grid — what "system" means here. */}
      <section className="px-[var(--section-pad-x)] pb-[clamp(40px,6vw,72px)]">
        <div className="mx-auto max-w-content">
          <div className="grid grid-cols-1 gap-8 border-t border-border pt-[clamp(40px,5vw,64px)] md:grid-cols-[14rem_1fr]">
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              How it is sold
            </span>
            <p className="max-w-narrow text-pull font-light leading-relaxed text-fg2">
              One done-for-you front office. branded+Flow builds it, installs it,
              and runs it — the five systems below working as one. There is no
              stripped-down version and no software for you to operate.
            </p>
          </div>
        </div>
      </section>

      {/* The five systems. */}
      <section className="px-[var(--section-pad-x)] pb-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <SystemsGrid systems={SYSTEMS} />
        </div>
      </section>

      {/* Optional add-on — clearly labelled, not a sixth pillar. */}
      <section className="px-[var(--section-pad-x)] pb-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <FrameReveal>
            <div
              className="relative overflow-hidden border border-border bg-bg-elevated p-[clamp(28px,4vw,56px)]"
              style={{ borderRadius: 2 }}
            >
              <span
                className="pointer-events-none absolute right-[clamp(20px,3vw,40px)] top-[clamp(20px,3vw,40px)] text-fg4"
                aria-hidden="true"
              >
                <EditorialMarks variant="bracket" />
              </span>

              <span className="font-mono text-eyebrow uppercase tracking-mono text-accent">
                Optional add-on / not a sixth system
              </span>

              <h2 className="mt-5 max-w-[20ch] text-h2 font-normal tracking-tighter text-fg1">
                Landing pages and website updates
              </h2>

              <p className="mt-6 max-w-narrow text-body font-light leading-relaxed text-fg2">
                If you need it, we can build landing pages and keep your website
                current. It is a clearly separate add-on — bolted on when it
                helps, never bundled in as one of the five systems and never
                required to get started.
              </p>

              <p className="mt-4 max-w-narrow text-[15px] font-light leading-relaxed text-fg3">
                Added on request and scoped on its own.
              </p>
            </div>
          </FrameReveal>
        </div>
      </section>

      {/* What it does not do — said plainly. */}
      <section className="px-[var(--section-pad-x)] pb-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              Where the line is
            </span>
            <h2 className="mt-5 max-w-[18ch] text-h3 font-normal tracking-tight text-fg1">
              What the front office does not do
            </h2>
          </ScrollReveal>
          <ul className="mt-[clamp(32px,4vw,56px)]">
            {[
              "Resolve project status — that stays with you and your team.",
              "Handle vendor or sub payments.",
              "Quote money on calls.",
              "Generate proposals.",
              "Cold-contact homeowners.",
            ].map((line, i) => (
              <li key={i}>
                <span className="block h-px w-full bg-border" aria-hidden="true" />
                <div className="grid grid-cols-[auto_1fr] gap-x-6 py-[clamp(16px,2vw,26px)]">
                  <span className="font-mono text-eyebrow uppercase tracking-mono text-fg4">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-body font-light leading-relaxed text-fg2">
                    {line}
                  </span>
                </div>
              </li>
            ))}
            <li>
              <span className="block h-px w-full bg-border" aria-hidden="true" />
            </li>
          </ul>
          <p className="mt-8 max-w-narrow text-[15px] font-light leading-relaxed text-fg3">
            Existing-customer, sub, and vendor calls are answered and captured
            for you — handed off, not resolved.
          </p>
        </div>
      </section>

      <CTASection
        heading="See where your front office is leaking."
        body="We start with a leak review of your calls, replies, follow-up, and presence — then scope the work to what you actually need. No pilots, no piecemeal."
        cta={{ label: "Get a Leak Review", href: "/front-office-leak-review" }}
        secondary={{ label: "Talk to us", href: "/contact" }}
      />
    </PageShell>
  );
}
