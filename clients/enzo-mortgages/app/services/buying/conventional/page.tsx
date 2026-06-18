import Link from "next/link";
import Image from "next/image";
import { CheckCircle, ArrowLeft, ArrowRight, Shield, TrendingDown, Clock, Users } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conventional Loans | Enzo Maldini",
  description: "Conventional mortgage loans with competitive rates and flexible terms. Down payments as low as 3% for qualified buyers.",
};

export default function ConventionalLoansPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/hero/IMG_6055.webp"
            alt="Conventional mortgage loans for qualified buyers"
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
          <p className="text-[#d4af37] font-semibold mb-4 tracking-widest uppercase text-sm">Home Buying → Conventional Loans</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 uppercase tracking-wide">
            Traditional Financing With <span className="text-[#d4af37]">Competitive Rates</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            The most popular choice for homebuyers with good credit. Down payments as low as 3% for qualified buyers.
          </p>
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
          >
            Get My Quote <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* What is a Conventional Loan - Educational Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/IMG_6096.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-10" 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-transparent to-zinc-900" />
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
                What Is A <span className="text-[#d4af37]">Conventional</span> Loan?
              </h2>
              <p className="text-zinc-300 text-lg leading-relaxed mb-6">
                Conventional loans are mortgages that aren't backed by a government agency like the FHA or VA. They're offered by private lenders and typically offer the best rates for borrowers with strong credit scores and stable income.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Unlike government-backed loans, conventional loans follow guidelines set by Fannie Mae and Freddie Mac. This means more flexibility in loan terms, competitive interest rates, and the ability to remove PMI once you reach 20% equity.
              </p>
              <p className="text-zinc-400 leading-relaxed">
                Conventional loans are ideal if you have a credit score of 620 or higher, a down payment of at least 3%, and a debt-to-income ratio below 45%. They're the go-to choice for most homebuyers who qualify.
              </p>
            </div>
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700">
              <Image
                src="/images/trust/IMG_2500.webp"
                alt="Happy family in their new home"
                fill
                className="object-cover"
              />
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
            Why Choose A <span className="text-[#d4af37]">Conventional</span> Loan?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <TrendingDown className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Low Down Payment</h3>
              <p className="text-zinc-400">As low as 3% down for first-time buyers, 5% for repeat buyers. Conventional 97 program makes homeownership accessible.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Competitive Rates</h3>
              <p className="text-zinc-400">Often the best rates for qualified borrowers. Strong credit scores unlock lower interest rates and save thousands over the life of the loan.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <CheckCircle className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Flexible Terms</h3>
              <p className="text-zinc-400">Choose from 10, 15, 20, or 30-year terms. Fixed or adjustable rates. Find the perfect payment schedule for your budget.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Clock className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">PMI Removal</h3>
              <p className="text-zinc-400">PMI can be removed once you reach 20% equity. Refinance or request removal when your home value increases.</p>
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
                  <span>Minimum 620 credit score (680+ for best rates)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Clean credit history with no recent bankruptcies</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Debt-to-income ratio typically below 45%</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Stable employment and income verification</span>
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
                  <span>Property appraisal and inspection</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Underwriting review (typically 2-3 weeks)</span>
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
              Why Orange County <span className="text-[#d4af37]">Trusts</span> Enzo
            </h2>
            <p className="text-zinc-300 text-xl max-w-2xl mx-auto">
              We've helped thousands of families secure conventional loans with competitive rates and exceptional service.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">2,000+</div>
              <div className="text-zinc-300">Families Served</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">21 Days</div>
              <div className="text-zinc-300">Average Closing Time</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-zinc-300">Five-Star Reviews</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
            <Image 
              src="/images/hero/IMG_6055.webp"
              alt=""
              fill
              className="object-cover grayscale opacity-15" 
              style={{ objectPosition: 'center top' }}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-zinc-900" />
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready To Get <span className="text-[#d4af37]">Pre-Approved</span>?
          </h2>
          <p className="text-zinc-300 text-xl mb-12">
            Let's check your eligibility and find the best conventional loan rate for your situation. No obligation, just honest guidance.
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
