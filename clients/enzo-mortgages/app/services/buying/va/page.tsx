import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Shield, Star, Heart, Users, CheckCircle } from "lucide-react";
import type { Metadata } from "next";
import { FAQSchema } from "@/app/components/Schema";

export const metadata: Metadata = {
  title: "VA Loans | Enzo Maldini",
  description: "Mortgage support for those who've served, handled with clarity and care. Knowledgeable, respectful guidance for VA loans.",
};

const faqs = [
  { question: "Do VA loans require a down payment?", answer: "No, VA loans offer 100% financing with no down payment required for eligible veterans and service members." },
  { question: "Is private mortgage insurance required on VA loans?", answer: "No, VA loans do not require private mortgage insurance (PMI), which can result in significant monthly savings." },
  { question: "Who is eligible for a VA loan?", answer: "Veterans, active-duty service members, National Guard members, and eligible surviving spouses may qualify for VA loans." },
];

export default function VALoansPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <FAQSchema faqs={faqs} />
      
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/va-loans-hero.webp"
            alt="VA loans for veterans and active military"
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
          <p className="text-[#d4af37] font-semibold mb-4 tracking-widest uppercase text-sm">Home Buying → VA Loans</p>
          <h1 
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 uppercase tracking-wide"
            data-testid="text-service-title"
          >
            Knowledgeable, <span className="text-[#d4af37]">Respectful</span> Guidance
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            Mortgage support for those who've served, handled with clarity and care. You've earned these benefits—let us help you use them.
          </p>
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
            data-testid="button-apply-now"
          >
            Get My Quote <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* What is a VA Loan - Educational Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/trust/IMG_6080.webp"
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
                What Is A <span className="text-[#d4af37]">VA</span> Loan?
              </h2>
              <p className="text-zinc-300 text-lg leading-relaxed mb-6">
                VA loans are a powerful benefit earned through military service. They offer 100% financing with no down payment, no PMI, and competitive interest rates. It's one of the best mortgage programs available—and you've earned it.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                The Department of Veterans Affairs guarantees a portion of the loan, which protects lenders and allows them to offer exceptional terms. This means you can buy a home with zero down payment, avoid private mortgage insurance, and often get better rates than conventional loans.
              </p>
              <p className="text-zinc-400 leading-relaxed">
                VA loans aren't just for first-time buyers—you can use your benefit multiple times. Whether you're buying your first home, upgrading, or refinancing, we'll help you maximize this valuable benefit.
              </p>
            </div>
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700 shadow-lg">
              <Image src="/images/hero/IMG_6062.webp"
                alt="Veteran and family achieving homeownership with VA loan benefits"
                fill
                className="object-cover"
                style={{ objectPosition: 'center top' }}
                sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          </div>
        </div>
      </section>

      {/* Key Benefits Section */}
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
            Why Choose A <span className="text-[#d4af37]">VA</span> Loan?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Zero Down Payment</h3>
              <p className="text-zinc-400">100% financing with no down payment required. Keep your savings for moving, furniture, or emergencies.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Star className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">No PMI</h3>
              <p className="text-zinc-400">No private mortgage insurance required. This can save you hundreds of dollars every month compared to conventional loans.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Heart className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Competitive Rates</h3>
              <p className="text-zinc-400">Often better rates than conventional loans. VA loans typically have lower interest rates, saving you money over the life of the loan.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Flexible Credit</h3>
              <p className="text-zinc-400">More lenient credit requirements. VA loans are more forgiving of past credit issues than conventional loans.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility & Process Section */}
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
            Eligibility & <span className="text-[#d4af37]">What To Expect</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">Who Qualifies</h3>
              <ul className="space-y-4 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Veterans with 90+ days active service</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Active-duty service members (6+ months)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>National Guard/Reserves (6+ years)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Eligible surviving spouses</span>
                </li>
              </ul>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">The Process</h3>
              <ul className="space-y-4 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Get your Certificate of Eligibility (COE)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Pre-approval in 24-48 hours</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Property must meet VA minimum standards</span>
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
        <div className="absolute inset-0">
          <Image
            src="/images/context/va-loans-hero.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
              We Honor Your <span className="text-[#d4af37]">Service</span>
            </h2>
            <p className="text-zinc-300 text-xl max-w-2xl mx-auto">
              VA loans are our specialty. We understand the process, respect your service, and make sure you get every benefit you've earned.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">100%</div>
              <div className="text-zinc-300">Zero Down Payment Available</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">$0</div>
              <div className="text-zinc-300">PMI Required</div>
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
            src="/images/context/IMG_6080.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-zinc-900" />
        </div>
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            You've Earned <span className="text-[#d4af37]">This Benefit</span>
          </h2>
          <p className="text-zinc-300 text-xl mb-12">
            Let's help you use your VA loan benefit. We'll check your eligibility, explain all your options, and guide you through every step with respect and clarity.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors btn-shiny"
              data-testid="button-apply-now"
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
            data-testid="link-back-services"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Buying
          </Link>
        </div>
      </div>
    </div>
  );
}
