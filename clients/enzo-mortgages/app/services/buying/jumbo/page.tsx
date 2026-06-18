import Link from "next/link";
import Image from "next/image";
import { CheckCircle, ArrowLeft, ArrowRight, Building, TrendingUp, Shield, Star } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jumbo Loans | Enzo Maldini",
  description: "Jumbo mortgage loans for luxury properties that exceed conforming loan limits. Competitive rates for high-value homes.",
};

export default function JumboLoansPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/hero/IMG_6055.webp"
            alt="Jumbo mortgage loans for luxury properties"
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
          <p className="text-[#d4af37] font-semibold mb-4 tracking-widest uppercase text-sm">Home Buying → Jumbo Loans</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 uppercase tracking-wide">
            Finance Your <span className="text-[#d4af37]">Dream Home</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            Financing for luxury properties that exceed conforming loan limits. Get the home of your dreams with competitive rates and exceptional service.
          </p>
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
          >
            Get My Quote <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* What is a Jumbo Loan - Educational Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/context/IMG_6096.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-transparent to-zinc-900" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700">
              <Image
                src="/images/hero/IMG_6055.webp"
                alt="Luxury home in Orange County"
                fill
                style={{ objectPosition: 'center top' }}
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
                What Is A <span className="text-[#d4af37]">Jumbo</span> Loan?
              </h2>
              <p className="text-zinc-300 text-lg leading-relaxed mb-6">
                Jumbo loans are mortgages that exceed the conforming loan limits set by Fannie Mae and Freddie Mac. In Orange County, that's typically $1,149,825 for 2024. If you're buying a home above this limit, you'll need a jumbo loan.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                While jumbo loans used to have significantly higher rates, today's market offers competitive rates that are often comparable to conventional loans. They're perfect for luxury properties, high-value homes, and buyers who want to finance their dream property.
              </p>
              <p className="text-zinc-400 leading-relaxed">
                Jumbo loans require stronger financial profiles—higher credit scores, larger down payments, and more cash reserves. But if you qualify, you can finance the home you've always wanted with terms that work for you.
              </p>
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
            Why Choose A <span className="text-[#d4af37]">Jumbo</span> Loan?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Building className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Higher Loan Limits</h3>
              <p className="text-zinc-400">Finance properties above conforming limits. Perfect for luxury homes in Orange County's premium markets.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <TrendingUp className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Competitive Rates</h3>
              <p className="text-zinc-400">Rates comparable to conventional loans. Today's jumbo loan rates are more competitive than ever.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Flexible Terms</h3>
              <p className="text-zinc-400">Fixed and adjustable rate options. Choose the term and rate structure that fits your financial goals.</p>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-[0_0_40px_rgba(47,169,159,0.15)]">
              <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/30 group-hover:shadow-[0_0_25px_rgba(47,169,159,0.3)] transition-all duration-500">
                <Star className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-3 text-lg">Luxury Properties</h3>
              <p className="text-zinc-400">Finance your dream home. Jumbo loans unlock access to premium real estate in Orange County's best neighborhoods.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Requirements & Process Section */}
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
            Requirements & <span className="text-[#d4af37]">What To Expect</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">Credit Requirements</h3>
              <ul className="space-y-4 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Credit score typically 700+ (720+ for best rates)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Down payment typically 10-20%</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Lower debt-to-income ratio requirements</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Cash reserves (6-12 months of payments)</span>
                </li>
              </ul>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">The Process</h3>
              <ul className="space-y-4 text-zinc-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Pre-approval with detailed financial review</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Property appraisal (often more detailed)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Underwriting review (typically 2-4 weeks)</span>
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
            src="/images/context/IMG_6096.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
              We Specialize In <span className="text-[#d4af37]">Luxury</span> Financing
            </h2>
            <p className="text-zinc-300 text-xl max-w-2xl mx-auto">
              Jumbo loans require expertise and attention to detail. We've helped hundreds of clients finance their dream homes in Orange County's premium markets.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">$2M+</div>
              <div className="text-zinc-300">Average Loan Amount</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">30 Days</div>
              <div className="text-zinc-300">Average Closing Time</div>
            </div>
            <div className="bg-zinc-800/50 backdrop-blur-sm p-8 rounded-2xl border border-zinc-700 text-center">
              <div className="text-4xl font-bold text-primary mb-2">100%</div>
              <div className="text-zinc-300">Client Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-zinc-900 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero/IMG_6055.webp"
            alt=""
            fill
            className="object-cover grayscale opacity-15"
            style={{ objectPosition: 'center top' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-zinc-900" />
        </div>
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready To Finance Your <span className="text-[#d4af37]">Dream Home</span>?
          </h2>
          <p className="text-zinc-300 text-xl mb-12">
            Let's discuss your jumbo loan options. We'll review your financial profile, explain all your options, and help you secure the best rate for your luxury property.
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
