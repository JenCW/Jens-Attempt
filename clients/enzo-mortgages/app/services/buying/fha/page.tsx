import Link from "next/link";
import { CheckCircle, ArrowLeft, ArrowRight, Shield, DollarSign, Heart, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "FHA Loans | Enzo Maldini",
  description: "FHA loans with flexible credit requirements and low down payments. Government-backed financing for qualified buyers.",
};

export default function FHALoansPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/first-time-buyer-hero.webp"
            alt="FHA loans for first-time and repeat homebuyers"
            fill
            className="object-cover grayscale opacity-40"
            priority 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/50" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24">
          <Link href="/services/buying" className="inline-flex items-center text-[#d4af37]/80 hover:text-[#d4af37] mb-6 text-sm transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home Buying
          </Link>
          <p className="text-[#d4af37] font-semibold mb-4 tracking-widest uppercase text-sm">Home Buying → FHA Loans</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 uppercase tracking-wide">
            Flexible Credit, <span className="text-[#d4af37]">Low Down Payment</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            Government-backed loans with flexible credit requirements and down payments as low as 3.5%. Perfect for first-time buyers and those rebuilding credit.
          </p>
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
          >
            Get My Quote <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* What is an FHA Loan - Educational Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/trust/IMG_2500.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-10" 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-transparent to-zinc-900" />
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700">
              <Image
                src="/images/context/IMG_6096.webp"
                alt="First-time homebuyers exploring FHA loan options"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
                What Is An <span className="text-[#d4af37]">FHA</span> Loan?
              </h2>
              <p className="text-zinc-300 text-lg leading-relaxed mb-6">
                FHA (Federal Housing Administration) loans are government-backed mortgages designed to make homeownership more accessible. They're perfect for first-time buyers, those with lower credit scores, or anyone who wants a low down payment option.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                The FHA doesn't actually lend money—they insure the loan, which protects lenders and allows them to offer more flexible terms. This means you can qualify with a credit score as low as 500 (with 10% down) or 580 (with just 3.5% down).
              </p>
              <p className="text-zinc-400 leading-relaxed">
                FHA loans require mortgage insurance (MIP), but they're often the best option for buyers who don't qualify for conventional loans or want to preserve cash for moving expenses and home improvements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Benefits Section */}
      <section className="relative bg-zinc-950 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/IMG_6083.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-15" 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-transparent to-zinc-950" />
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white text-center mb-16 uppercase tracking-wide">
            Why Choose An <span className="text-[#d4af37]">FHA</span> Loan?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <DollarSign className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Low Down Payment</h3>
              <p className="text-zinc-400">Just 3.5% down with 580+ credit score. 10% down for scores 500-579. Much lower than conventional loans.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Flexible Credit</h3>
              <p className="text-zinc-400">Approve borrowers with lower credit scores. Past credit issues don't automatically disqualify you.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Heart className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Gift Funds Allowed</h3>
              <p className="text-zinc-400">100% of down payment can be gifted from family members. Makes homeownership possible for more buyers.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Lower Closing Costs</h3>
              <p className="text-zinc-400">Sellers can contribute up to 6% toward closing costs. Reduces your out-of-pocket expenses significantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Requirements & Process Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/IMG_6097.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-10" 
          />
        </div>
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-12 uppercase tracking-wide">
            Requirements & <span className="text-[#d4af37]">What To Expect</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">Credit Requirements</h3>
              <ul className="space-y-4 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Credit score of 580+ for 3.5% down</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Credit score 500-579 requires 10% down</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Property must be primary residence</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Debt-to-income ratio up to 50% (with compensating factors)</span>
                </li>
              </ul>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">The Process</h3>
              <ul className="space-y-4 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Pre-approval in 24-48 hours</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Property must meet FHA minimum standards</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Mortgage insurance required (upfront and annual)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Average closing time: 30-45 days</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="relative bg-zinc-950 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/IMG_6096.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-20" 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950" />
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
              We Help <span className="text-[#d4af37]">First-Time</span> Buyers Succeed
            </h2>
            <p className="text-zinc-300 text-xl max-w-2xl mx-auto">
              FHA loans are our specialty. We guide you through every step with patience and clarity.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">85%</div>
              <div className="text-zinc-300">Of Our FHA Clients Are First-Time Buyers</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">3.5%</div>
              <div className="text-zinc-300">Average Down Payment</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">30 Days</div>
              <div className="text-zinc-300">Average Time to Close</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/first-time-buyer-hero.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-15" 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-zinc-900" />
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready To Make Your <span className="text-[#d4af37]">Dream</span> A Reality?
          </h2>
          <p className="text-zinc-300 text-xl mb-12">
            Let's see if an FHA loan is right for you. We'll check your eligibility and explain all your options—no pressure, just honest guidance.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors btn-shiny"
            >
              Get My Quote <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border border-primary text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Talk to Enzo
            </Link>
          </div>
        </div>
      </section>

      {/* Back Link */}
      <div className="py-8 px-6 border-t border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <Link 
            href="/services/buying" 
            className="inline-flex items-center text-zinc-400 hover:text-white text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Buying
          </Link>
        </div>
      </div>
    </div>
  );
}
