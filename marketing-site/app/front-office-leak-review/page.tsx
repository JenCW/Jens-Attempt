import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { ProblemLedger } from "@/components/sections/ProblemLedger";
import { ProcessLine } from "@/components/sections/ProcessLine";
import { CTASection } from "@/components/sections/CTASection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { FrameReveal } from "@/components/motion/FrameReveal";
import { EditorialMarks } from "@/components/graphics/EditorialMarks";
import { ImageFrame } from "@/components/graphics/ImageFrame";
import Link from "next/link";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Front Office Leak Review",
  description:
    "A plain map of where calls, inquiries, follow-up, and visibility are leaking in your front office — and what a managed system would catch. The first step before anything is scoped.",
};

/* What gets looked at during the review. Each row is one place work slips
   in a small remodeling front office. These are diagnostic areas, not the
   five systems — the review comes first, scoping comes after. */
const REVIEW_ITEMS = [
  {
    label: "Calls & missed inquiries",
    line: "How many calls go to voicemail, ring out, or land after hours — and how many of those callers never call back.",
  },
  {
    label: "Reply speed",
    line: "How long a new inquiry waits before a real reply, across the phone, email, and web forms you already have.",
  },
  {
    label: "Follow-up",
    line: "What happens to a lead after the first contact — whether anyone follows up a second and third time, or it goes quiet.",
  },
  {
    label: "Presence & visibility",
    line: "Whether your digital presence makes you look like a real, current business — social, Google Business Profile, reviews.",
  },
  {
    label: "Owner visibility",
    line: "Whether you can actually see what came in, what got answered, and what slipped — without piecing it together by memory.",
  },
];

/* The done-for-you review process. No tools to install, no homework. */
const REVIEW_STEPS = [
  {
    n: "01",
    title: "You tell us what's breaking",
    body: "A short conversation about how calls, leads, and your front office run today. You talk, we listen. Nothing to prepare.",
  },
  {
    n: "02",
    title: "We map the leaks",
    body: "We look at where calls, inquiries, follow-up, and visibility are slipping, and put it down in plain language — not a sales deck.",
  },
  {
    n: "03",
    title: "You get the map",
    body: "A clear write-up of where work is leaking and what a built-and-run system would catch. Yours to keep, whether or not you go further.",
  },
  {
    n: "04",
    title: "Then, if it fits, we scope it",
    body: "Only after the review do we talk about what building and running the system would take for you. Pricing comes after, because every front office is different.",
  },
];

export default function FrontOfficeLeakReviewPage() {
  return (
    <PageShell>
      <EditorialHero
        eyebrow="01 / The first step"
        headline={
          <>
            We map where your{" "}
            <span data-follow-target className="text-accent-bright">
              front office is leaking
            </span>
            .
          </>
        }
        sub="Before anything is built or priced, we look at exactly where calls, inquiries, follow-up, and visibility are slipping — and hand you a plain map of it. You are doing the work. This shows you where it gets dropped."
        primaryCta={{ label: "Start a Leak Review", href: "#leak-review" }}
        secondaryCta={{ label: "Book a Call", href: "/book" }}
      />

      {/* What we look at — the leaks, as an editorial ledger. */}
      <ProblemLedger
        eyebrow="What gets reviewed"
        heading="Five places work slips in a remodeling front office."
        items={REVIEW_ITEMS}
      />

      {/* What the owner walks away with — paired editorial plate + plain copy. */}
      <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
        <div className="mx-auto grid max-w-content items-start gap-[clamp(40px,6vw,80px)] md:grid-cols-2">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              What you receive
            </span>
            <h2 className="mt-5 max-w-[18ch] text-h2 font-normal tracking-tighter text-fg1">
              A plain map of the leaks. Not a pitch.
            </h2>
            <p className="mt-8 max-w-narrow text-body font-light leading-relaxed text-fg2">
              You get a clear write-up of where calls, inquiries, follow-up, and
              visibility are slipping today — and what a built-and-managed system
              would catch in each spot. Written in plain language, tied to your
              actual front office, not a generic checklist.
            </p>
            <p className="mt-5 max-w-narrow text-body font-light leading-relaxed text-fg2">
              It is yours to keep. There is no pressure to go further, and no
              pricing on it — pricing only makes sense after we have seen the
              gaps, because every front office is carrying a different load.
            </p>
            <ul className="mt-10 border-t border-border">
              {[
                "Where calls and inquiries are going unanswered",
                "How fast new leads actually get a reply",
                "Where follow-up stops and leads go cold",
                "How current your presence looks to a homeowner",
                "What you can and can't see as the owner",
              ].map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-4 border-b border-border py-4"
                >
                  <span aria-hidden="true" className="mt-1 text-fg4">
                    <EditorialMarks variant="plus" className="h-3 w-3" />
                  </span>
                  <span className="text-body font-light leading-relaxed text-fg2">
                    {line}
                  </span>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          {/* Break-rhythm: the plate sits offset and sticky on wide screens. */}
          <FrameReveal className="md:sticky md:top-32">
            <ImageFrame
              ratio="4/5"
              caption="Leak map / sample plate"
            />
            <p className="mt-5 max-w-[40ch] font-mono text-eyebrow uppercase tracking-mono text-fg4">
              A real one is written for your business. We don&apos;t fabricate
              numbers — we map what is actually happening.
            </p>
          </FrameReveal>
        </div>
      </section>

      {/* How the review runs — the done-for-you process. */}
      <ProcessLine
        eyebrow="How the review works"
        heading="Four steps. None of them are yours to run."
        steps={REVIEW_STEPS}
      />

      {/* The lead form — clearly-marked client stub that links to booking. */}
      <section
        id="leak-review"
        className="scroll-mt-28 px-[var(--section-pad-x)] py-[var(--section-pad-y)]"
      >
        <div className="mx-auto max-w-content">
          <ScrollReveal>
            <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
              Start your review
            </span>
            <h2 className="mt-5 max-w-[20ch] text-h2 font-normal tracking-tighter text-fg1">
              Tell us where it hurts most.
            </h2>
            <p className="mt-8 max-w-narrow text-body font-light leading-relaxed text-fg2">
              A few details so we know who we&apos;re mapping for. No homework, no
              obligation. We&apos;ll come back to set up the review.
            </p>
          </ScrollReveal>

          {/* Lead form — intentional client stub.

              There is no backend wired up for this yet. The form is marked
              up honestly: the fields capture intent, but submitting routes the
              owner to /book to actually set up the review. When a real handler
              exists, point the <form> at it (e.g. action="/api/leak-review",
              method="post") and remove the stub note below. Do NOT invent a
              backend or fake a "submitted" state. */}
          <ScrollReveal delay={0.1}>
            <form
              // action="/api/leak-review"  // TODO: wire when the handler exists
              className="mt-[clamp(40px,6vw,72px)] border-t border-border"
            >
              <div className="grid gap-x-[clamp(24px,4vw,56px)] gap-y-0 md:grid-cols-2">
                <Field
                  id="name"
                  label="Your name"
                  type="text"
                  autoComplete="name"
                />
                <Field
                  id="business"
                  label="Business name"
                  type="text"
                  autoComplete="organization"
                />
                <Field
                  id="phone"
                  label="Phone"
                  type="tel"
                  autoComplete="tel"
                />
                <Field
                  id="email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                />
              </div>

              <div className="border-b border-border py-6">
                <label
                  htmlFor="gap"
                  className="block font-mono text-eyebrow uppercase tracking-mono text-fg3"
                >
                  Your biggest gap
                </label>
                <textarea
                  id="gap"
                  name="gap"
                  rows={3}
                  placeholder="Missed calls? Leads going cold? No follow-up? Tell us where it slips most."
                  className="mt-3 w-full resize-none border-none bg-transparent text-body font-light leading-relaxed text-fg1 placeholder:text-fg4 focus:outline-none"
                />
              </div>

              <div className="mt-[clamp(32px,5vw,56px)] flex flex-col items-start gap-4">
                <Link href="/book" className="btn-primary">
                  Set up my Leak Review
                </Link>
                <p className="max-w-narrow font-mono text-eyebrow uppercase tracking-mono text-fg4">
                  This sends you to booking to lock a time. Prefer to talk first?
                  Email{" "}
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="text-fg3 underline decoration-border underline-offset-4 hover:text-accent-bright"
                  >
                    {CONTACT.email}
                  </a>{" "}
                  or call{" "}
                  <a
                    href={`tel:${CONTACT.officePhone}`}
                    className="text-fg3 underline decoration-border underline-offset-4 hover:text-accent-bright"
                  >
                    {CONTACT.officePhoneDisplay}
                  </a>
                  .
                </p>
              </div>
            </form>
          </ScrollReveal>
        </div>
      </section>

      <CTASection
        heading="The front office is where things slip. Let's find out where."
        body="You answer the calls, sort the chaos, and chase the follow-up — until something gets dropped. The Leak Review shows you where, in plain language, before anything is built or priced."
        cta={{ label: "Start a Leak Review", href: "#leak-review" }}
        secondary={{ label: "Book a Call", href: "/book" }}
      />
    </PageShell>
  );
}

/* One ruled form field — mono label over a hairline-underlined input,
   keeping the editorial ledger feel rather than a boxed SaaS input. */
function Field({
  id,
  label,
  type,
  autoComplete,
}: {
  id: string;
  label: string;
  type: string;
  autoComplete?: string;
}) {
  return (
    <div className="border-b border-border py-6">
      <label
        htmlFor={id}
        className="block font-mono text-eyebrow uppercase tracking-mono text-fg3"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        className="mt-3 w-full border-none bg-transparent text-body font-light text-fg1 placeholder:text-fg4 focus:outline-none"
      />
    </div>
  );
}
