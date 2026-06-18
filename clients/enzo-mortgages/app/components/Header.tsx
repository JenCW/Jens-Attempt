"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import EnzoLogo from "./EnzoLogo";
import MobileMenu from "./MobileMenu";
import { ChevronDown } from "lucide-react";

const serviceCategories = [
  {
    label: "Buying",
    href: "/services/buying",
    programs: [
      { label: "Conventional", href: "/services/buying/conventional" },
      { label: "FHA Loans", href: "/services/buying/fha" },
      { label: "VA Loans", href: "/services/buying/va" },
      { label: "Jumbo Loans", href: "/services/buying/jumbo" },
    ],
  },
  {
    label: "Refinance",
    href: "/services/refinance",
    programs: [
      { label: "Rate & Term", href: "/services/refinance/rate-term" },
      { label: "Cash-Out", href: "/services/refinance/cash-out" },
      { label: "Streamline", href: "/services/refinance/streamline" },
    ],
  },
  {
    label: "Non-QM",
    href: "/services/non-qm",
    programs: [
      { label: "DSCR Loans", href: "/services/non-qm/dscr" },
      { label: "Bank Statement", href: "/services/non-qm/bank-statement" },
      { label: "Foreign National", href: "/services/non-qm/foreign-national" },
      { label: "Asset-Based", href: "/services/non-qm/asset-based" },
    ],
  },
];

export default function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [textColor, setTextColor] = useState<"light" | "dark">("light");

  // Hide header on landing pages - they use MinimalHeader instead
  if (pathname?.startsWith("/landing")) {
    return null;
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      
      // Detect background color based on scroll position and section
      // For now, assume most sections are dark, so use light text
      // This can be enhanced to detect actual section backgrounds
      setTextColor("light");
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navTextClass = textColor === "light" 
    ? "text-white hover:text-primary" 
    : "text-zinc-950 hover:text-primary";

  return (
    <>
    <header className={`sticky top-0 z-50 w-full border-b-2 border-metallic-gold shadow-lg backdrop-blur-xl transition-all ${
      isScrolled ? "bg-transparent" : "bg-zinc-950/85"
    }`}>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-6">
          <div className="flex-shrink-0">
            <EnzoLogo size="lg" className="sm:scale-100 scale-90" />
          </div>
          
          <nav className="hidden lg:flex items-center gap-1">
            {serviceCategories.map((category) => (
              <div key={category.href} className="relative group">
                <Link
                  href={category.href}
                  className={`flex items-center gap-1 px-4 py-2 text-base font-semibold uppercase tracking-wide ${navTextClass} hover:bg-white/5 rounded-full transition-colors`}
                  data-testid={`link-nav-${category.label.toLowerCase()}`}
                >
                  {category.label}
                  <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180" />
                </Link>
                
                <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="bg-zinc-950/95 backdrop-blur-xl border border-metallic-gold shadow-xl p-4 min-w-[220px]" style={{
                    boxShadow: '0 8px 25px rgba(212,175,55,0.3), 0 0 20px rgba(244,208,63,0.15)'
                  }}>
                    {category.programs.map((program) => (
                      <Link
                        key={program.href}
                        href={program.href}
                        className="block px-3 py-2 text-base text-zinc-200 hover:text-primary hover:bg-white/5 transition-colors rounded"
                        data-testid={`link-nav-${program.label.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {program.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            
            <Link
              href="/blog"
              className={`px-4 py-2 text-base font-semibold uppercase tracking-wide ${navTextClass} hover:bg-white/5 rounded-full transition-colors`}
              data-testid="link-nav-blog"
            >
              Blog
            </Link>
            
            <Link
              href="/about"
              className={`px-4 py-2 text-base font-semibold uppercase tracking-wide ${navTextClass} hover:bg-white/5 rounded-full transition-colors`}
              data-testid="link-nav-about"
            >
              About
            </Link>
            
            <Link
              href="/contact"
              className={`px-4 py-2 text-base font-semibold uppercase tracking-wide ${navTextClass} hover:bg-white/5 rounded-full transition-colors`}
              data-testid="link-nav-contact"
            >
              Contact
            </Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <Link
              href="tel:+19495220606"
              className="hidden lg:inline-flex text-sm text-zinc-200 hover:text-primary transition-colors"
              data-testid="link-nav-phone-support"
            >
              Support: (949) 522-0606
            </Link>
            <Link
              href="/apply"
              className="btn-luxury hidden sm:inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold uppercase tracking-wider whitespace-nowrap rounded-md border-2 shadow-lg hover:shadow-xl transition-all duration-300"
              data-testid="button-calculator-nav"
            >
              Get My Quote
            </Link>
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
    </>
  );
}
