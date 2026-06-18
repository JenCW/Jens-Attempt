import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, ArrowRight, Phone } from "lucide-react";
import CityCardsGrid from "../components/orange-county/CityCardsGrid";

export const metadata: Metadata = {
  title: "Orange County Mortgage Broker | Top-Rated Loan Officer | Enzo Maldini",
  description: "Top-rated Orange County mortgage broker serving Irvine, Newport Beach, Santa Ana, and Anaheim. 500+ five-star reviews, 2,000+ families served. Get competitive mortgage rates with personalized service. NMLS #1984772.",
  keywords: [
    "Orange County mortgage broker",
    "OC mortgage broker",
    "Irvine mortgage broker",
    "Newport Beach mortgage broker",
    "Santa Ana mortgage broker",
    "Anaheim mortgage broker",
    "Orange County loan officer",
    "OC mortgage lender",
  ],
};

export default function OrangeCountyMortgageBrokerPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <section className="py-24 px-6 bg-gradient-to-b from-zinc-950 to-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            Orange County <span className="gradient-text">Mortgage Broker</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 mb-8 leading-relaxed">
            Top-rated mortgage broker serving all of Orange County. Get competitive rates, fast closings, and personalized service from a trusted loan officer with 500+ five-star reviews.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact" className="btn-luxury inline-flex items-center gap-2 px-8 py-4">
              Talk to Enzo <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="tel:+19495220606" className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border border-primary/30 text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors">
              <Phone className="w-5 h-5" />
              Call (949) 522-0606
            </Link>
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            Serving All of Orange County
          </h2>
          <CityCardsGrid 
            cities={[
              { city: "Irvine", description: "Conventional, FHA, VA, and jumbo loans" },
              { city: "Newport Beach", description: "Luxury home financing and refinancing" },
              { city: "Santa Ana", description: "First-time buyer programs and down payment assistance" },
              { city: "Anaheim", description: "Investment property loans and cash-out refinancing" },
            ]}
          />
        </div>
      </section>

      {/* Why Choose */}
      <section className="py-16 px-6 bg-zinc-950">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            Why Choose Enzo as Your Orange County Mortgage Broker?
          </h2>
          <div className="space-y-6">
            {[
              "Access to 100+ lenders for the best rates",
              "Average 21-day closings (vs. industry 30-45 days)",
              "500+ five-star reviews from Orange County clients",
              "2,000+ families served across OC",
              "24/7 availability for consultations",
              "Specialized in all loan types: FHA, VA, conventional, jumbo, investment",
              "Transparent pricing with no hidden fees",
              "Personal service from application to closing",
            ].map((benefit, i) => (
              <div key={i} className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-zinc-300 text-lg">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-gradient-to-br from-zinc-900 to-zinc-950">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Work with Orange County's Top Mortgage Broker?
          </h2>
          <p className="text-zinc-300 text-lg mb-8">
            Get your personalized rate quote today. No obligation, completely free.
          </p>
          <Link href="/contact" className="btn-luxury inline-flex items-center gap-2 px-8 py-4">
            Get Started <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
