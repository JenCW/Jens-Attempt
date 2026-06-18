"use client";

import React, { useState } from "react";
import {
  ChevronRight,
  CheckCircle,
  Clock,
  FileText,
  Home,
  Search,
  Key,
  Phone,
} from "lucide-react";

type TimelineStatus = "complete" | "active" | "ready" | "pending";
type TimelineIcon =
  | "start"
  | "docs"
  | "home"
  | "review"
  | "check"
  | "success";
type CtaVariant = "primary" | "secondary" | "tertiary";

interface TimelineStep {
  id: number;
  title: string;
  duration: string;
  icon: TimelineIcon;
  status: TimelineStatus;
  clientView: string;
  loView: string;
  nextStep: string;
  cta: string;
  ctaType: CtaVariant;
}

const timelineSteps: TimelineStep[] = [
  {
    id: 1,
    title: "Pre-Qualification",
    duration: "15 minutes",
    icon: "start",
    status: "ready",
    clientView:
      "Quick financial snapshot over the phone or online. No hard credit pull yet—just honest numbers about what you can afford.",
    loView:
      "I review your income, debts, and credit profile to determine realistic price range and loan programs. I'm checking for red flags before you fall in love with a house you can't buy.",
    nextStep:
      "You get a pre-qual letter within 24 hours. Use it to shop seriously, but know it's not the full approval yet.",
    cta: "Start Your Pre-Qual",
    ctaType: "primary",
  },
  {
    id: 2,
    title: "Pre-Approval",
    duration: "3-5 days",
    icon: "docs",
    status: "active",
    clientView:
      "Full application submitted. I pull your credit, verify income (W2s, paystubs, tax returns), and review assets. This is the real deal—sellers and agents take you seriously now.",
    loView:
      "I'm running your complete file through underwriting guidelines, ordering verification of employment, confirming down payment sources, and identifying any conditions upfront. I want zero surprises later.",
    nextStep:
      "You receive a conditional approval letter with specific loan amount and terms. This makes your offer competitive in multiple-bid situations.",
    cta: "Get Pre-Approved",
    ctaType: "primary",
  },
  {
    id: 3,
    title: "Property Found & Offer Accepted",
    duration: "1-3 days",
    icon: "home",
    status: "pending",
    clientView:
      "You found the house. Offer accepted. Purchase contract signed. Now the clock starts—inspection period, appraisal ordered, title work begins.",
    loView:
      "I lock your rate, order appraisal immediately, submit full loan package to underwriting, and coordinate with your agent and escrow. Every day matters here—I'm managing deadlines you don't even know exist.",
    nextStep:
      "Appraisal gets scheduled within 48 hours. I'm monitoring for any contract addendums or inspection issues that could affect financing.",
    cta: "Questions About This Stage?",
    ctaType: "secondary",
  },
  {
    id: 4,
    title: "Processing & Underwriting",
    duration: "7-14 days",
    icon: "review",
    status: "pending",
    clientView:
      "The waiting phase. You'll get requests for updated paystubs, bank statements, explanation letters for deposits or credit inquiries. Respond same-day—delays here push your closing date.",
    loView:
      "Underwriter is reviewing every page of your file. I'm clearing conditions, ordering verifications, tracking appraisal completion, and fighting for exceptions when needed. This is where deals die if not managed properly.",
    nextStep:
      "You receive Clear to Close—the underwriter has approved everything. Final walkthrough can be scheduled, moving truck can be booked.",
    cta: "Check Your Status",
    ctaType: "secondary",
  },
  {
    id: 5,
    title: "Clear to Close",
    duration: "3-5 days",
    icon: "check",
    status: "pending",
    clientView:
      "Final numbers are locked. You receive Closing Disclosure showing exact amount due at closing. Wire instructions sent. You review, sign disclosures, and prepare funds.",
    loView:
      "I'm confirming no new credit inquiries, no job changes, no large deposits. Coordinating final figures with escrow, ensuring title is clear, and scheduling signing appointment. One mistake here costs everyone money.",
    nextStep:
      "Closing day scheduled. You'll sign documents with notary, wire your down payment and closing costs, and receive keys same day (usually).",
    cta: "What to Bring to Closing",
    ctaType: "secondary",
  },
  {
    id: 6,
    title: "Funded & Closed",
    duration: "Complete",
    icon: "success",
    status: "complete",
    clientView:
      "Documents signed. Funds wired to seller. Deed recorded with county. Keys in hand. You're a homeowner. First payment typically due 30-45 days from closing.",
    loView:
      "Loan is sold to investor or held in portfolio. You receive welcome packet from servicer (who you make payments to). I stay available for questions about escrow, property taxes, insurance changes, or future refinance opportunities.",
    nextStep:
      "Set up auto-pay with your loan servicer, file your Closing Disclosure for taxes, and enjoy your home. I'll check in at 6 months to review your rate and equity position.",
    cta: "Refer a Friend",
    ctaType: "tertiary",
  },
];

const statusColor = (status: TimelineStatus) => {
  switch (status) {
    case "complete":
      return "bg-emerald-500";
    case "active":
      return "bg-blue-500";
    case "ready":
      return "bg-purple-500";
    default:
      return "bg-zinc-700";
  }
};

const statusRing = (active: boolean) =>
  active ? "ring-4 ring-primary/30 shadow-2xl" : "shadow-lg";

const StepIcon = ({ icon }: { icon: TimelineIcon }) => {
  switch (icon) {
    case "start":
      return <Phone className="w-5 h-5" />;
    case "docs":
      return <FileText className="w-5 h-5" />;
    case "home":
      return <Home className="w-5 h-5" />;
    case "review":
      return <Search className="w-5 h-5" />;
    case "check":
      return <Clock className="w-5 h-5" />;
    case "success":
      return <Key className="w-5 h-5" />;
    default:
      return <CheckCircle className="w-5 h-5" />;
  }
};

const ctaStyles = (variant: CtaVariant) => {
  if (variant === "primary") {
    return "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg hover:shadow-xl";
  }
  if (variant === "secondary") {
    return "bg-zinc-800 text-white hover:bg-zinc-700 border border-zinc-700";
  }
  return "bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border border-zinc-700";
};

export function MortgageTimeline() {
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const toggleStep = (stepId: number) =>
    setActiveStep((prev) => (prev === stepId ? null : stepId));

  const expandedStep = timelineSteps.find((step) => step.id === activeStep);

  return (
    <section
      className="relative bg-zinc-950 text-white rounded-[32px] shadow-2xl overflow-hidden border border-zinc-800"
      data-testid="mortgage-timeline"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(47,169,159,0.14),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(147,51,234,0.10),transparent_28%)] pointer-events-none" />

      <div className="relative px-6 md:px-10 lg:px-14 py-12 md:py-16">
        <div className="text-center mb-12">
          <p className="text-primary font-semibold mb-3 tracking-widest uppercase text-sm">
            The Mortgage Process
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Every Step, No Surprises
          </h2>
          <p className="text-base md:text-lg text-zinc-300 max-w-2xl mx-auto">
            Six clearly defined milestones from pre-qualification to closing.
          </p>
        </div>

        {/* Desktop Timeline */}
        <div className="hidden lg:block relative" data-testid="timeline-desktop">
          <div
            className="absolute top-12 left-0 right-0 h-1 bg-zinc-800 z-0"
            style={{ marginLeft: "2.5rem", marginRight: "2.5rem" }}
          />

          <div className="grid grid-cols-6 gap-4 relative z-10">
            {timelineSteps.map((step) => {
              const isActive = activeStep === step.id;
              return (
                <div key={step.id} className="flex flex-col items-center gap-3">
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={`step-panel-${step.id}`}
                    onClick={() => toggleStep(step.id)}
                    data-testid={`timeline-step-${step.id}-desktop`}
                    className={`relative w-24 h-24 rounded-full ${statusColor(
                      step.status
                    )} flex flex-col items-center justify-center text-white transition-transform duration-200 cursor-pointer hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary/40 ${statusRing(
                      isActive
                    )}`}
                  >
                    <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-zinc-950 border-2 border-zinc-400 text-white font-bold text-sm flex items-center justify-center shadow">
                      {step.id}
                    </span>
                    <StepIcon icon={step.icon} />
                  </button>

                  <div className="text-center">
                    <h3 className="font-bold text-white text-sm mb-1">
                      {step.title}
                    </h3>
                    <span className="text-xs text-zinc-300 bg-zinc-900 px-2 py-1 rounded-full border border-zinc-700">
                      {step.duration}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {expandedStep && (
            <div
              id={`step-panel-${expandedStep.id}`}
              className="mt-10 bg-zinc-900 rounded-2xl shadow-2xl p-8 border border-zinc-700 animate-fadeIn"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <StepIcon icon={expandedStep.icon} />
                    <h2 className="text-2xl font-bold text-white">
                      {expandedStep.title}
                    </h2>
                  </div>
                  <p className="text-sm text-zinc-400">{expandedStep.duration}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStep(null)}
                  className="text-zinc-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 rounded-full p-1"
                  aria-label="Collapse details"
                >
                  ✕
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-950/40 p-5 rounded-lg border border-blue-900/40">
                  <h3 className="font-bold text-blue-200 mb-2 flex items-center gap-2">
                    <span className="text-xl" aria-hidden>
                      👤
                    </span>
                    What You Experience
                  </h3>
                  <p className="text-zinc-200 leading-relaxed">
                    {expandedStep.clientView}
                  </p>
                </div>

                <div className="bg-purple-950/35 p-5 rounded-lg border border-purple-900/40">
                  <h3 className="font-bold text-purple-200 mb-2 flex items-center gap-2">
                    <span className="text-xl" aria-hidden>
                      🎯
                    </span>
                    What I&apos;m Doing
                  </h3>
                  <p className="text-zinc-200 leading-relaxed">
                    {expandedStep.loView}
                  </p>
                </div>
              </div>

              <div className="bg-emerald-950/30 p-5 rounded-lg border border-emerald-900/40 mb-6">
                <h3 className="font-bold text-emerald-200 mb-2 flex items-center gap-2">
                  <ChevronRight className="w-5 h-5" /> What Happens Next
                </h3>
                <p className="text-zinc-200 leading-relaxed">
                  {expandedStep.nextStep}
                </p>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  className={`px-8 py-3 rounded-lg font-bold text-lg transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-100 ${ctaStyles(
                    expandedStep.ctaType
                  )}`}
                >
                  {expandedStep.cta}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Timeline - vertical with numbered milestones */}
        <div className="lg:hidden space-y-0" data-testid="timeline-mobile">
          {timelineSteps.map((step, index) => {
            const isActive = activeStep === step.id;
            return (
              <div key={step.id} className="relative flex gap-4">
                {/* Vertical line */}
                {index < timelineSteps.length - 1 && (
                  <div className="absolute left-[1.375rem] top-14 bottom-0 w-0.5 bg-zinc-800" />
                )}
                {/* Milestone number circle */}
                <div
                  className={`relative z-10 flex-shrink-0 w-12 h-12 rounded-full ${statusColor(
                    step.status
                  )} flex items-center justify-center text-white font-bold text-lg shadow-lg border-2 border-white`}
                  aria-hidden
                >
                  {step.id}
                </div>
                {/* Card */}
                <div className="relative flex-1 min-w-0 pb-6">
                  <div className="bg-zinc-900 rounded-xl shadow-md overflow-hidden border border-zinc-800">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      aria-controls={`mobile-step-panel-${step.id}`}
                      onClick={() => toggleStep(step.id)}
                      data-testid={`timeline-step-${step.id}-mobile`}
                      className="w-full p-4 flex items-center gap-3 text-left hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-4 focus:ring-primary/20 rounded-xl"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                          Step {step.id}
                        </span>
                        <h3 className="font-bold text-white mt-0.5">{step.title}</h3>
                        <span className="text-xs text-zinc-400">
                          {step.duration}
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 text-zinc-400 flex-shrink-0 transition-transform ${
                          isActive ? "rotate-90" : ""
                        }`}
                      />
                    </button>

                  {isActive && (
                    <div
                      id={`mobile-step-panel-${step.id}`}
                      className="p-4 pt-0 space-y-4 border-t border-zinc-800 mt-2"
                    >
                      <div className="bg-blue-950/40 p-4 rounded-lg border border-blue-900/30">
                        <h4 className="font-bold text-blue-200 mb-2 text-sm">
                          What You Experience
                        </h4>
                        <p className="text-zinc-200 text-sm leading-relaxed">
                          {step.clientView}
                        </p>
                      </div>

                      <div className="bg-purple-950/35 p-4 rounded-lg border border-purple-900/30">
                        <h4 className="font-bold text-purple-200 mb-2 text-sm">
                          What I&apos;m Doing
                        </h4>
                        <p className="text-zinc-200 text-sm leading-relaxed">
                          {step.loView}
                        </p>
                      </div>

                      <div className="bg-emerald-950/30 p-4 rounded-lg border border-emerald-900/30">
                        <h4 className="font-bold text-emerald-200 mb-2 text-sm">
                          What Happens Next
                        </h4>
                        <p className="text-zinc-200 text-sm leading-relaxed">
                          {step.nextStep}
                        </p>
                      </div>

                      <button
                        type="button"
                        className={`w-full px-6 py-3 rounded-lg font-bold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-100 ${ctaStyles(
                          step.ctaType
                        )}`}
                      >
                        {step.cta}
                      </button>
                    </div>
                  )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white shadow-2xl border border-white/20">
          <h3 className="text-2xl font-bold mb-3">
            Ready to Start Your Journey?
          </h3>
          <p className="text-blue-50 mb-6 max-w-2xl mx-auto">
            Every day you wait is a day you&apos;re paying rent instead of
            building equity. Let&apos;s see what you qualify for—15 minutes, no
            obligation.
          </p>
          <button
            type="button"
            className="bg-zinc-950 text-white border border-zinc-700 px-8 py-4 rounded-lg font-bold text-lg hover:bg-zinc-900 transition-colors shadow-lg focus:outline-none focus:ring-4 focus:ring-primary/30"
          >
            Get Your Free Pre-Qualification
          </button>
        </div>
      </div>
    </section>
  );
}

export default MortgageTimeline;
