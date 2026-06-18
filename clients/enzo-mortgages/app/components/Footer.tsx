"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Phone, Mail } from "lucide-react";
import { SiInstagram, SiGoogle, SiFacebook, SiTiktok, SiYoutube, SiLinkedin, SiThreads } from "react-icons/si";
import EnzoLogo from "./EnzoLogo";

export default function Footer() {
  const pathname = usePathname();

  // Hide footer on landing pages - they use MinimalFooter instead
  if (pathname?.startsWith("/landing")) {
    return null;
  }

  return (
    <footer className="border-t-2 border-metallic-gold bg-zinc-900 text-white py-6 md:py-8">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Top Section: Logo, Tagline, Contact, Social */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 pb-6 border-b-2 border-metallic-gold">
          {/* Logo & Tagline */}
          <div className="space-y-2">
            <EnzoLogo size="sm" showTagline />
            <p className="text-sm text-zinc-300 leading-relaxed">
              Trust is the luxury everyone deserves.
            </p>
          </div>

          {/* Contact Info */}
          <div className="space-y-2">
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Contact Us</h2>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <a href="tel:+19495220606" className="text-zinc-200 hover:text-primary transition-colors text-sm">(949) 522-0606</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                <a href="mailto:enzo@enzomortgages.com" className="text-zinc-200 hover:text-primary transition-colors text-sm break-all">enzo@enzomortgages.com</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                <a href="mailto:info@enzomortgages.com" className="text-zinc-200 hover:text-primary transition-colors text-sm break-all">info@enzomortgages.com</a>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="space-y-2">
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Follow Us</h2>
            <div className="flex items-center gap-2 flex-wrap">
              <a 
                href="https://g.page/enzo-mortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="Google My Business"
                data-testid="link-social-google"
              >
                <SiGoogle className="w-4 h-4" />
              </a>
              <a 
                href="https://www.facebook.com/enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="Facebook"
                data-testid="link-social-facebook"
              >
                <SiFacebook className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com/enzo_mortgages"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="Instagram"
                data-testid="link-social-instagram"
              >
                <SiInstagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.threads.net/@enzo_morgages"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="Threads"
                data-testid="link-social-threads"
              >
                <SiThreads className="w-4 h-4" />
              </a>
              <a
                href="https://www.tiktok.com/@enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="TikTok"
                data-testid="link-social-tiktok"
              >
                <SiTiktok className="w-4 h-4" />
              </a>
              <a 
                href="https://www.youtube.com/@enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="YouTube"
                data-testid="link-social-youtube"
              >
                <SiYoutube className="w-4 h-4" />
              </a>
              <a 
                href="https://www.linkedin.com/company/enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-zinc-800 border-2 border-[#FFD700] flex items-center justify-center text-zinc-100 hover:text-primary hover:border-[#FFC700] transition-all hover:scale-110 rounded shadow-[0_0_10px_rgba(255,215,0,0.3)]"
                aria-label="LinkedIn"
                data-testid="link-social-linkedin"
              >
                <SiLinkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Middle Section: Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 md:gap-6 mb-6">

          <div>
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Services</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/services/buying" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Buying</Link></li>
              <li><Link href="/services/refinance" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Refinance</Link></li>
              <li><Link href="/services/non-qm" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Non-QM Loans</Link></li>
              <li><Link href="/services/buying/first-time" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">First-Time Buyers</Link></li>
              <li><Link href="/services/buying/va" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">VA Loans</Link></li>
            </ul>
          </div>
          
          <div>
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Tools</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/tools" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">All Tools</Link></li>
              <li><Link href="/tools/calculator" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Mortgage Calculator</Link></li>
              <li><Link href="/tools/home-valuation" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Home Valuation</Link></li>
              <li><Link href="/tools/down-payment" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Down Payment Calculator</Link></li>
              <li><Link href="/tools/rates" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Live Rates</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Service Areas</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/orange-county-mortgage-broker" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Orange County</Link></li>
              <li><Link href="/orange-county-mortgage-broker" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Los Angeles</Link></li>
              <li><Link href="/orange-county-mortgage-broker" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">San Diego</Link></li>
              <li><Link href="/orange-county-mortgage-broker" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Bay Area</Link></li>
              <li><Link href="/orange-county-mortgage-broker" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Sacramento</Link></li>
              <li><Link href="/orange-county-mortgage-broker" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">All California</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Loan Programs</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/landing/va-loan" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">VA Loans</Link></li>
              <li><Link href="/landing/buying" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Buying</Link></li>
              <li><Link href="/landing/refinance" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Refinance</Link></li>
              <li><Link href="/landing/cash-out" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Cash-Out</Link></li>
              <li><Link href="/landing/investment" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Investment Property</Link></li>
            </ul>
          </div>
          
          <div>
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Resources</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/blog" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Blog</Link></li>
              <li><Link href="/about" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">About Enzo</Link></li>
              <li><Link href="/contact" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Contact</Link></li>
              <li><Link href="/apply" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Get My Quote</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-white mb-2 uppercase tracking-wide text-sm">Legal</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/privacy" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Terms of Service</Link></li>
              <li><Link href="/disclaimer" className="text-zinc-300 hover:text-primary transition-colors inline-block py-1 flex items-center">Disclaimer</Link></li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Section: Licensing & Compliance */}
        <div className="border-t border-zinc-800 pt-4 space-y-3">
          {/* NMLS & Licensing Info */}
          <div className="text-center space-y-1">
            <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6 text-sm text-zinc-300">
              <p>
                <span className="font-semibold text-white">Enzo Maldini</span> - NMLS #1984772
              </p>
              <span className="hidden md:inline text-zinc-600">|</span>
              <p>
                <span className="font-semibold text-white">E Mortgage Capital, Inc.</span> - NMLS #1416824
              </p>
            </div>
            <p className="text-sm text-zinc-400">
              <a href="https://www.nmlsconsumeraccess.org/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline">
                Verify License
              </a>
            </p>
            <p className="text-sm text-zinc-300 font-medium">Equal Housing Lender</p>
          </div>

          {/* Tagline & Copyright */}
          <div className="text-center space-y-1 pt-3 border-t border-zinc-800">
            <p className="text-base md:text-lg font-semibold text-white">
              The Ferrari of Home Loans
            </p>
            <p className="text-sm text-zinc-300">
              &copy; {new Date().getFullYear()} Enzo Maldini. All rights reserved.
            </p>
          </div>

          {/* Disclaimer */}
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-xs text-zinc-400 leading-relaxed">
              For information purposes only. This is not a commitment to lend or extend credit. 
              Information and/or dates are subject to change without notice. All loans are subject to 
              credit approval. E Mortgage Capital, Inc. d/b/a E Mortgage Capital. NMLS# 1416824. 
              Equal Housing Lender. <a href="https://www.nmlsconsumeraccess.org/" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary transition-colors">NMLS Consumer Access</a>
            </p>
          </div>

          {/* Credit */}
          <div className="text-center pt-2">
            <p className="text-xs text-zinc-500">
              Made by <a href="https://brandedflow.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 transition-colors underline">branded+flow</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
