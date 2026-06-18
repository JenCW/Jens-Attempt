import Link from "next/link";
import Image from "next/image";
import { CheckCircle, ArrowLeft, Heart, ArrowRight, Home, GraduationCap, Shield, Users } from "lucide-react";
import type { Metadata } from "next";
import ValuationForm from "../../../components/ValuationForm";

export const metadata: Metadata = {
  title: "First-Time Buyer Programs | Enzo Maldini",
  description: "Special mortgage programs for first-time homebuyers. Low down payments, competitive rates, and expert guidance through every step.",
};

export default function FirstTimeBuyerPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/first-time-buyer-hero.webp"
            alt="First-time homebuyers in Orange County"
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
          <p className="text-[#d4af37] font-semibold mb-4 tracking-widest uppercase text-sm">Home Buying → First-Time Buyers</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 uppercase tracking-wide">
            Your First Home Is a <span className="text-[#d4af37]">Big Deal</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            Special programs and guidance designed specifically for first-time homebuyers. We make the process clear, stress-free, and exciting.
          </p>
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
            data-testid="button-apply-first-time"
          >
            Get My Quote <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* What is First-Time Buyer - Educational Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/trust/IMG_2500.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-transparent to-zinc-900" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
                Buying Your <span className="text-[#d4af37]">First Home</span>
              </h2>
              <p className="text-zinc-300 text-lg leading-relaxed mb-6">
                Buying your first home is one of life's biggest milestones—and it doesn't have to be overwhelming. We specialize in helping first-time buyers navigate the process with confidence and clarity.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                As a first-time buyer, you have access to special programs with low down payments, down payment assistance, and educational resources. We'll explain every step, answer all your questions, and make sure you understand exactly what you're signing up for.
              </p>
              <p className="text-zinc-400 leading-relaxed">
                You don't need to be a real estate expert. That's our job. We'll guide you through pre-approval, house hunting, making an offer, inspections, and closing. You focus on finding your dream home—we'll handle the rest.
              </p>
            </div>
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700 shadow-lg">
              <Image src="/images/context/IMG_6083.webp"
                alt="Happy first-time homebuyers celebrating their new home"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          </div>
        </div>
      </section>

      {/* Available Programs Section */}
      <section className="relative bg-zinc-950 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/context/IMG_6083.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-transparent to-zinc-950" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white text-center mb-16 uppercase tracking-wide">
            Available <span className="text-[#d4af37]">Programs</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Home className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Conventional 97</h3>
              <p className="text-zinc-400">Just 3% down for first-time buyers. Perfect for those with good credit who want to preserve cash.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">FHA Loans</h3>
              <p className="text-zinc-400">3.5% down with flexible credit requirements. Ideal if your credit score is below 680.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Heart className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Down Payment Assistance</h3>
              <p className="text-zinc-400">Access to local and state programs. Grants and loans to help cover your down payment and closing costs.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <GraduationCap className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Homebuyer Education</h3>
              <p className="text-zinc-400">We'll walk you through the entire process. No question is too basic—we're here to help you succeed.</p>
            </div>
          </div>
        </div>
      </section>

      {/* What to Expect Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/context/IMG_6097.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-10"
          />
        </div>
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-12 uppercase tracking-wide">
            What To <span className="text-[#d4af37]">Expect</span>
          </h2>
          <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 mb-8">
            <div className="flex items-start gap-4 mb-6">
              <Heart className="w-8 h-8 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-bold text-white mb-2 text-xl">Your First Home Is a Big Deal</h3>
                <p className="text-zinc-300">We understand this is one of the biggest decisions of your life. Our team will guide you through every step with patience and clarity.</p>
              </div>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-6 rounded-xl border border-zinc-700">
              <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-wide">The Process</h3>
              <ul className="space-y-3 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Pre-approval in as little as 24 hours</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Clear explanation of all costs and fees</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Regular updates throughout the process</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Personal guidance from Enzo himself</span>
                </li>
              </ul>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-6 rounded-xl border border-zinc-700">
              <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-wide">We'll Help You</h3>
              <ul className="space-y-3 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Understand your loan options</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Find down payment assistance programs</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Navigate inspections and appraisals</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Close on time and on budget</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Home Valuation Tool */}
      <section className="relative bg-zinc-950 py-24 overflow-hidden">
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4 uppercase tracking-wide">
              Get Your <span className="text-[#d4af37]">Home Valuation</span>
            </h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Find out what your property is worth. Get an instant valuation to help you make informed decisions.
            </p>
          </div>
          <div className="bg-zinc-900/50 border border-zinc-700 rounded-xl p-8 backdrop-blur-sm">
            <ValuationForm />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="relative bg-zinc-950 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/context/first-time-buyer-hero.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
              We Love <span className="text-[#d4af37]">First-Time</span> Buyers
            </h2>
            <p className="text-zinc-300 text-xl max-w-2xl mx-auto">
              Helping first-time buyers achieve homeownership is our passion. We've guided hundreds of families through their first purchase with patience, clarity, and care.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-zinc-300">First-Time Buyers Helped</div>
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
        <div className="absolute inset-0">
          <Image
            src="/images/trust/IMG_2500.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-zinc-900" />
        </div>
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready To Start Your <span className="text-[#d4af37]">Journey</span>?
          </h2>
          <p className="text-zinc-300 text-xl mb-12">
            Let's get you pre-approved and start house hunting. We'll explain every step, answer all your questions, and make sure you feel confident throughout the process.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors btn-shiny"
              data-testid="button-apply-first-time"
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
