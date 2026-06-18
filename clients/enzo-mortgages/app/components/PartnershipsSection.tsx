"use client";

import Image from "next/image";
import { Award, Shield, CheckCircle, Building2 } from "lucide-react";

interface Partnership {
  name: string;
  logo?: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
}

const partnerships: Partnership[] = [
  {
    name: "NMLS Licensed",
    description: "Nationally licensed mortgage professional",
    icon: Shield,
  },
  {
    name: "BBB Accredited",
    description: "Better Business Bureau accredited business",
    icon: Award,
  },
  {
    name: "Zillow Premier Agent",
    description: "Top-rated agent on Zillow",
    icon: Building2,
  },
  {
    name: "Google Verified",
    description: "Verified business with 4.9+ star rating",
    icon: CheckCircle,
  },
];

// Add actual logo images if available
const logoPartners = [
  {
    name: "Freddie Mac",
    logo: "/images/partners/freddie-mac.png", // Placeholder path
  },
  {
    name: "Fannie Mae",
    logo: "/images/partners/fannie-mae.png", // Placeholder path
  },
  {
    name: "Ginnie Mae",
    logo: "/images/partners/ginnie-mae.png", // Placeholder path
  },
  {
    name: "VA Loans",
    logo: "/images/partners/va-loans.png", // Placeholder path
  },
];

export default function PartnershipsSection() {
  return (
    <section className="relative bg-zinc-100 py-16 border-y border-zinc-200" data-testid="section-partnerships">
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-primary font-semibold mb-2 tracking-widest uppercase text-sm">
            Trusted & Recognized
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 uppercase tracking-wide mb-4">
            Partnerships & Recognitions
          </h2>
          <p className="text-zinc-600 text-lg max-w-2xl mx-auto">
            We're proud to be recognized by leading organizations and work with trusted partners.
          </p>
        </div>

        {/* Badges/Recognitions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {partnerships.map((partnership, i) => {
            const Icon = partnership.icon;
            return (
              <div
                key={i}
                className="bg-white border-2 border-zinc-200 rounded-xl p-6 text-center hover:border-primary transition-colors shadow-sm hover:shadow-md"
              >
                {Icon && (
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 border border-primary/30/20 rounded-full mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                )}
                <h3 className="font-bold text-zinc-900 mb-2">{partnership.name}</h3>
                <p className="text-zinc-600 text-sm">{partnership.description}</p>
              </div>
            );
          })}
        </div>

        {/* Partner Logos */}
        <div className="border-t border-zinc-200 pt-12">
          <h3 className="text-xl font-bold text-zinc-900 text-center mb-8 uppercase tracking-wide">
            Trusted Partners
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center opacity-60 hover:opacity-100 transition-opacity">
            {logoPartners.map((partner, i) => (
              <div
                key={i}
                className="relative w-32 h-16 grayscale hover:grayscale-0 transition-all"
              >
                {/* Placeholder for logos - replace with actual Image components when logos are available */}
                <div className="w-full h-full bg-white border-2 border-zinc-200 rounded flex items-center justify-center">
                  <span className="text-zinc-500 text-xs text-center px-2">
                    {partner.name}
                  </span>
                </div>
                {/* Uncomment when logos are available:
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  fill
                  className="object-contain"
                  sizes="128px"
                />
                */}
              </div>
            ))}
          </div>
        </div>

        {/* Additional Trust Indicators */}
        <div className="mt-12 pt-12 border-t border-zinc-200">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-zinc-600 text-sm uppercase tracking-wide">
                Five-Star Reviews
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">2,000+</div>
              <div className="text-zinc-600 text-sm uppercase tracking-wide">
                Families Served
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">2015</div>
              <div className="text-zinc-600 text-sm uppercase tracking-wide">
                Trusted Since
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
