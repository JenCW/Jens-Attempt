import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, ArrowRight, Phone, FileText, DollarSign } from "lucide-react";

export const metadata: Metadata = {
  title: "Bank Statement Loans California | Self-Employed Mortgage Loans | Orange County",
  description: "Bank statement loans for self-employed borrowers in California. Qualify with 12-24 months of bank statements instead of tax returns. Perfect for business owners, freelancers, and independent contractors. NMLS #1984772.",
  keywords: [
    "bank statement loans California",
    "bank statement loans CA",
    "self-employed mortgage California",
    "bank statement loans Orange County",
    "self-employed home loans",
    "no tax return mortgage",
    "bank statement loans for business owners",
    "California bank statement loans",
  ],
};

export default function BankStatementLoansCaliforniaPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <section className="py-24 px-6 bg-gradient-to-b from-zinc-950 to-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            Bank Statement Loans <span className="text-primary">California</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 mb-8 leading-relaxed">
            Self-employed? Qualify for a mortgage using bank statements instead of tax returns. Perfect for business owners, freelancers, and independent contractors in California.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact" className="btn-luxury inline-flex items-center gap-2 px-8 py-4">
              Get Pre-Approved <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="tel:+19495220606" className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border border-primary/30 text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors">
              <Phone className="w-5 h-5" />
              Call (949) 522-0606
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            How Bank Statement Loans Work
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              {
                step: "1",
                title: "Provide Bank Statements",
                description: "Submit 12-24 months of personal or business bank statements",
                icon: FileText,
              },
              {
                step: "2",
                title: "We Calculate Income",
                description: "We use deposits to calculate your qualifying income",
                icon: DollarSign,
              },
              {
                step: "3",
                title: "Get Approved",
                description: "Qualify based on your actual cash flow, not tax returns",
                icon: CheckCircle,
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-zinc-800 border border-zinc-700 p-6 rounded-lg text-center">
                  <div className="w-12 h-12 bg-primary/20 border border-primary/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-primary font-bold text-2xl mb-2">{item.step}</div>
                  <h3 className="font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-zinc-400 text-sm">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-6 bg-zinc-950">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            Perfect For Self-Employed Borrowers
          </h2>
          <div className="space-y-6">
            {[
              "No tax returns required - use bank statements instead",
              "12 or 24 months of statements accepted",
              "Qualify based on deposits, not reported income",
              "Available for purchases and refinances",
              "Competitive rates for qualified borrowers",
              "Same premium service as all our clients",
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
            Ready to Get Approved with Bank Statements?
          </h2>
          <p className="text-zinc-300 text-lg mb-8">
            Self-employed borrowers in California can qualify for mortgages using bank statements. Get started today.
          </p>
          <Link href="/contact" className="btn-luxury inline-flex items-center gap-2 px-8 py-4">
            Talk to Enzo <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
