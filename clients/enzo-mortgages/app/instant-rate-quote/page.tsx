import type { Metadata } from "next";
import InstantRateQuoteForm from "./InstantRateQuoteFormClient";

export const metadata: Metadata = {
  title: "Instant Rate Quote | Get Your Personalized Mortgage Rate in 60 Seconds | Orange County",
  description: "Get an instant, personalized mortgage rate quote in 60 seconds. No credit check required. See your rate for conventional, FHA, VA, and jumbo loans in Orange County, CA.",
  keywords: [
    "instant rate quote",
    "mortgage rate quote",
    "Orange County mortgage rates",
    "quick rate quote",
    "personalized mortgage rate",
    "mortgage rate calculator",
  ],
};

export default function InstantRateQuotePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 to-zinc-900">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Get Your <span className="text-primary">Instant Rate Quote</span>
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto">
            Answer 4 quick questions and get a personalized mortgage rate estimate in 60 seconds. No credit check required.
          </p>
        </div>
        <InstantRateQuoteForm />
      </div>
    </div>
  );
}
