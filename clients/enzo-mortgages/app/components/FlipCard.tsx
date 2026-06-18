"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Home, BadgeDollarSign, Building2, Globe, TrendingDown, FileText } from "lucide-react";

const iconMap = {
  Home,
  BadgeDollarSign,
  Building2,
  Globe,
  TrendingDown,
  FileText,
};

interface FlipCardProps {
  title: string;
  description: string;
  href: string;
  iconName: keyof typeof iconMap;
  programs: string[] | { label: string; href: string }[];
  testId: string;
  highlight?: boolean;
}

export default function FlipCard({ title, description, href, iconName, programs, testId, highlight }: FlipCardProps) {
  const Icon = iconMap[iconName];
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="group perspective-1000 h-[420px] w-full cursor-pointer relative z-10"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onFocus={() => setIsFlipped(true)}
      onBlur={() => setIsFlipped(false)}
      tabIndex={0}
      role="button"
      aria-expanded={isFlipped}
      data-testid={testId}
    >
      <div 
        className="relative w-full h-full transition-all duration-500 transform-style-3d"
        style={{ 
          transform: isFlipped ? 'rotateY(180deg) scale(1.05)' : 'rotateY(0deg)',
          boxShadow: isFlipped 
            ? "0 25px 50px rgba(0,0,0,0.5), 0 0 40px rgba(45,212,191,0.15)" 
            : "0 10px 30px rgba(0,0,0,0.4)"
        }}
      >
        {/* Front of card */}
        <div className="absolute inset-0 backface-hidden" style={{ transform: 'rotateY(0deg)' }}>
          <div className={`h-full bg-zinc-900 border-2 rounded-2xl overflow-hidden flex flex-col transition-all duration-500 shadow-lg relative ${
            highlight 
              ? "border-primary bg-gradient-to-br from-primary/10 to-zinc-900" 
              : "border-zinc-700 group-hover:border-primary"
          }`}>
            {/* Background Image */}
            <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
              {title === "First-Time Buyer" && (
                <Image
                  src="/images/context/IMG_6083.webp"
                  alt="First-time homebuyers"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
              {title === "Buy A Home" && (
                <Image
                  src="/images/context/IMG_6074.webp"
                  alt="Happy families buying homes"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
              {title === "Refinance" && (
                <Image
                  src="/images/context/refinance-hero.webp"
                  alt="Home refinancing process"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
              {title === "Investment Property" && (
                <Image
                  src="/images/context/IMG_6096.webp"
                  alt="Real estate investment"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
              {title === "Non-QM Loans" && (
                <Image
                  src="/images/trust/IMG_6080.webp"
                  alt="Alternative loan options"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
            </div>
            <div className="relative z-10 p-10 flex flex-col h-full">
              <div className={`w-20 h-20 border-2 shadow-lg flex items-center justify-center mb-6 transition-all duration-300 rounded-xl ${
                highlight
                  ? "bg-primary/20 border-primary/50 group-hover:bg-primary/30 group-hover:scale-110"
                  : "bg-primary/10 border-primary/30 group-hover:bg-primary/20 group-hover:border-primary/50 group-hover:scale-110"
              }`}>
                <Icon className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-3xl font-bold mb-4 uppercase tracking-wide text-white">
                {title}
              </h3>
              <p className="text-lg text-zinc-200 leading-relaxed flex-grow font-medium">{description}</p>
              {highlight && (
                <div className="mt-4 mb-2 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                  <p className="text-sm text-zinc-100 font-medium">
                    💡 <strong>Down Payment Help:</strong> Programs available starting at 3% down with assistance options.
                  </p>
                </div>
              )}
              <div className="mt-4 flex items-center text-primary font-medium">
                <span className="text-zinc-200">Hover to see programs</span>
                <ArrowRight className="w-4 h-4 ml-2 animate-pulse text-primary" />
              </div>
            </div>
          </div>
        </div>

        {/* Back of card */}
        <div className="absolute inset-0 backface-hidden" style={{ transform: 'rotateY(180deg)' }}>
          <div className="h-full bg-zinc-900 border border-primary/25 rounded-2xl p-8 flex flex-col shadow-[0_0_50px_rgba(47,169,159,0.3)]">
            <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-wide border-b border-zinc-700 pb-3">
              {title} Programs
            </h3>
            <div className="flex-grow space-y-1">
              {programs.map((program, index) => {
                const isString = typeof program === "string";
                const label = isString ? program : program.label;
                const programHref = isString ? href : program.href;
                return (
                  <Link
                    key={`${programHref}-${label}-${index}`}
                    href={programHref}
                    className="flex items-center gap-2 text-zinc-200 hover:text-emerald-300 transition-all py-2 px-3 hover:bg-zinc-800 border border-transparent hover:border-emerald-300/30 hover:translate-x-1"
                    data-testid={`link-program-${label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <ArrowRight className="w-4 h-4" />
                    {label}
                  </Link>
                );
              })}
            </div>
            <Link
              href="/tools/calculator"
              className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-300 text-zinc-900 font-semibold rounded hover:bg-emerald-300/90 transition-colors mt-4 text-center"
              data-testid={`button-explore-options-${title.toLowerCase().replace(/\s+/g, "-")}`}
            >
              My Mortgage Options
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
