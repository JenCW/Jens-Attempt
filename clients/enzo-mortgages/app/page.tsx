"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Clock, CheckCircle, Phone, Calculator, Shield } from "lucide-react";
// Static imports for above-the-fold content
import FlipCard from "./components/FlipCard";
import FloatInObserver from "./components/FloatInObserver";
import { VideoModal } from "./components/VideoModal";
// Lazy load FAQ schema - it's just structured data, not critical for initial render
const HomepageFAQSchema = dynamic(() => import("./components/HomepageFAQSchema"), { ssr: false });

// Lazy load below-the-fold and interactive components
const AvailabilitySection = dynamic(() => import("./components/AvailabilitySection"), { ssr: true });
// Defer LiveRates - it's heavy and makes API calls, load after initial render
const LiveRates = dynamic(() => import("./components/LiveRates"), { 
  ssr: false,
  loading: () => null, // Don't show loading state - just defer
});
const HeroRatesSlider = dynamic(() => import("./components/HeroRatesSlider"), { ssr: false });
const MortgageTimeline = dynamic(() => import("./components/MortgageTimeline"), { ssr: false });
const WhoWeAreWhatWeDoSection = dynamic(() => import("./components/WhoWeAreWhatWeDoSection"), { ssr: true });

// Dynamic imports for heavy components
const RefinanceLeadCalculator = dynamic(() => import("./components/RefinanceLeadCalculator"), { ssr: false });
const ExitIntentHandler = dynamic(() => import("./components/ExitIntentHandler"), { ssr: false });
const LeadMagnetPopup = dynamic(() => import("./components/LeadMagnetPopup"), { ssr: false });
const ReviewWidgets = dynamic(() => import("./components/ReviewWidgets"), { ssr: false });
const Chatbot = dynamic(() => import("./components/Chatbot"), { ssr: false });
const TrustStrip = dynamic(() => import("./components/TrustStrip"), { ssr: false });
const TrustMarquee = dynamic(() => import("./components/TrustMarquee"), { ssr: false });
const ValuationPopup = dynamic(() => import("./components/ValuationPopup"), { ssr: false });
const ValuationPopupTrigger = dynamic(() => import("./components/ValuationPopupTrigger"), { ssr: false });
const MortgageCalculatorModal = dynamic(() => import("./components/MortgageCalculatorModal"), { ssr: false });

const serviceCards = [
  {
    title: "First-Time Buyer",
    description: "Your first home is a big deal. We make it simple with 3% down programs, down payment assistance, and step-by-step guidance.",
    href: "/services/buying/first-time",
    iconName: "Home" as const,
    programs: ["Conventional 97 (3% down)", "FHA (3.5% down)", "Down Payment Assistance", "First-Time Buyer Programs"],
    highlight: true,
  },
  {
    title: "Buy A Home",
    description: "Find the right loan for your dream home with competitive rates and expert guidance.",
    href: "/services/buying",
    iconName: "Home" as const,
    programs: ["Conventional", "FHA", "VA", "Jumbo"],
  },
  {
    title: "Refinance",
    description: "Lower your rate, reduce your payment, or access your home's equity.",
    href: "/services/refinance",
    iconName: "TrendingDown" as const,
    programs: ["Rate & Term", "Cash-Out", "Streamline", "VA IRRRL"],
  },
  {
    title: "Investment Property",
    description: "Build your portfolio with DSCR loans that qualify based on rental income.",
    href: "/services/non-qm/dscr",
    iconName: "Building2" as const,
    programs: ["DSCR Loans", "Portfolio Loans", "Fix & Flip", "Multi-Unit"],
  },
];

export default function HomePage() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [showLiveRates, setShowLiveRates] = useState(false);
  const [showFAQSchema, setShowFAQSchema] = useState(false);

  // Show LiveRates immediately - it's above the fold and should be visible on load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShowLiveRates(true);
    }
  }, []);

  // Defer FAQ schema loading - it's just structured data, not critical for initial render
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const timer = setTimeout(() => setShowFAQSchema(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <>
    {showFAQSchema && <HomepageFAQSchema />}
    <FloatInObserver>
    <ExitIntentHandler />
    <LeadMagnetPopup delay={90} />
    <VideoModal
      isOpen={isVideoOpen}
      onClose={() => setIsVideoOpen(false)}
      videoSrc="/videos/IMG_6181.mp4"
    />
    <MortgageCalculatorModal
      isOpen={isCalculatorOpen}
      onClose={() => setIsCalculatorOpen(false)}
      defaultTab="payment"
    />
    {/* Rates Marquee at TOP of Hero - Load after initial render */}
    {showLiveRates && <LiveRates />}
    
    {/* Hero Section */}
    <section className="relative h-screen max-h-screen min-h-[600px] flex items-center justify-center overflow-hidden" data-testid="section-hero">
      {/* Background Image - Optimized for performance */}
      <div className="absolute inset-0 z-[1] hero-image-container">
        <Image
          src="/images/optimized/hero/Hero_Image.webp"
          alt="Enzo Maldini - The Ferrari of Home Loans"
          fill
          className="object-cover hero-bg-image"
          style={{ objectPosition: 'center top' }}
          priority
          sizes="100vw"
          quality={85}
          loading="eager"
          fetchPriority="high"
        />
        {/* Single combined overlay for performance */}
        <div className="absolute inset-0 bg-black/25" aria-hidden="true"></div>
      </div>
      
      <div className="relative z-30 w-full max-w-5xl mx-auto text-center px-6 pt-8 md:pt-12 pb-32">
        <h1
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 animate-fade-in-up drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] hero-title"
          data-testid="text-hero-title"
        >
          <span className="text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] hero-title-white">ENZO</span> <span className="gradient-text drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] hero-title-gradient">MALDINI</span>
        </h1>
        <p className="text-white font-bold mb-4 tracking-widest uppercase animate-fade-in-up animation-delay-50 text-xl md:text-2xl lg:text-3xl hero-tagline hero-title-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] relative z-50">The Ferrari of Home Loans</p>
        <p
          className="text-lg md:text-xl lg:text-2xl text-white mb-6 max-w-3xl mx-auto animate-fade-in-up animation-delay-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] font-medium hero-subtitle"
          data-testid="text-hero-subtitle"
        >
          We believe everyone deserves to see dreams come true. We understand the magnitude of faith you put in us and carry that privilege as our own — because at Enzo Maldini, we believe <span className="font-bold text-primary drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">Trust Is A Luxury Everyone Deserves</span>.
        </p>
        <p className="text-white/90 font-bold mb-3 tracking-wide uppercase animate-fade-in-up animation-delay-250 text-base md:text-lg drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">We Guarantee</p>
        <div className="flex flex-wrap items-center justify-center gap-4 mb-4 animate-fade-in-up animation-delay-300">
          <div className="flex items-center gap-2 text-white text-sm md:text-base drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span>21-day loan closing</span>
          </div>
          <div className="flex items-center gap-2 text-white text-sm md:text-base drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            <Shield className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span>Personalized transparent service</span>
          </div>
          <div className="flex items-center gap-2 text-white text-sm md:text-base drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            <Clock className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span>15-minute response time</span>
          </div>
          <div className="flex items-center gap-2 text-white text-sm md:text-base drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            <Phone className="w-4 h-4 md:w-5 md:h-5 text-primary" />
            <span>24/7 receptionist</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-400 hero-cta mb-4 relative z-40">
          <button
            onClick={() => setIsCalculatorOpen(true)}
            className="btn-luxury hero-button inline-flex items-center gap-2 relative z-40"
            data-testid="button-explore-options"
          >
            <Calculator className="w-5 h-5" />
            My Mortgage Options
          </button>
        </div>
        <p className="text-white/90 text-xs md:text-sm mt-2 animate-fade-in-up animation-delay-500 font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          No credit pull • 60 seconds
        </p>
        {/* Interactive rate slider - prominent in hero */}
        {showLiveRates && (
          <div className="w-full max-w-md mx-auto mt-8 animate-fade-in-up animation-delay-300">
            <HeroRatesSlider />
          </div>
        )}
      </div>
      
      {/* Trust Marquee at BOTTOM of Hero (above fold) - Positioned absolutely at bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-30">
        <TrustMarquee variant="dark" />
      </div>
    </section>

    {/* SECTION 1: Who We Are & What We Do */}
    <WhoWeAreWhatWeDoSection />

    {/* SECTION 2: How The Process Works */}
    <section className="relative bg-zinc-950 py-32 border-y border-metallic-gold">
      <div className="w-full max-w-7xl mx-auto px-6">
        <MortgageTimeline />
      </div>
    </section>

    {/* Refinance Savings Calculator - DARK Background */}
    <section className="relative bg-zinc-950 overflow-hidden py-20">
      <RefinanceLeadCalculator />
    </section>

    {/* Interactive Service Cards - DARK Background - 4 PROMINENT CARDS */}
    <section className="relative bg-zinc-950 py-24 md:py-32 overflow-hidden" data-testid="section-services">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16">
          <div className="text-center mb-20">
            <p className="text-primary font-semibold mb-6 tracking-widest uppercase text-sm float-in">
              Your Mortgage Journey
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 tracking-wide float-in animation-delay-100">
              What's Your Goal?
            </h2>
            <p className="text-zinc-300 text-lg text-center mb-4 max-w-2xl mx-auto float-in animation-delay-200 leading-relaxed">
              Choose your path. Each option reveals tailored loan programs designed for your specific situation.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 lg:gap-10 float-in-stagger max-w-6xl mx-auto">
            {serviceCards.map((card) => (
              <div
                key={card.href}
                className="float-in"
              >
                <FlipCard
                  title={card.title}
                  description={card.description}
                  href={card.href}
                  iconName={card.iconName}
                  programs={card.programs}
                  testId={`card-service-${card.title.toLowerCase().replace(/\s+/g, "-")}`}
                  highlight={card.highlight}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Review Widgets & Testimonials - Combined Section - DARK */}
    <section className="relative bg-zinc-950 py-24 md:py-40 overflow-hidden border-t border-metallic-gold">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/trust/IMG_6094.webp"
          alt=""
          fill
          className="object-cover opacity-15 grayscale"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-zinc-950/60 to-zinc-950/90" />
      </div>
      <div className="relative z-10">
        <ReviewWidgets />
        <div className="mt-12 flex justify-center relative z-20">
          <button
            onClick={() => setIsCalculatorOpen(true)}
            className="btn-luxury inline-flex items-center gap-2 px-8 py-4 relative z-20"
            data-testid="button-reviews-explore-options"
          >
            <Calculator className="w-5 h-5" />
            My Mortgage Options
          </button>
        </div>
      </div>
    </section>

    {/* 24/7 Availability Section - DARK Background */}
    <section className="relative bg-zinc-950 py-24 md:py-40 overflow-hidden border-t border-metallic-gold">
      <AvailabilitySection />
    </section>

    {/* Why Clients Choose Enzo - Final CTA */}
    <section className="relative bg-zinc-950 min-h-[80vh] flex items-center py-24 md:py-40 overflow-hidden border-t border-metallic-gold" data-testid="section-why-sam">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/trust/client-handshake.webp"
          alt="Why choose Enzo Maldini - Trusted mortgage loan officer in Orange County with 500+ five-star reviews and 2,000+ families served"
          fill
          quality={75}
          className="object-cover opacity-10"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-zinc-950/90" />
      </div>
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 text-center">
        <p className="text-primary font-semibold mb-8 tracking-widest uppercase text-sm float-in">
          Why Clients Choose Enzo
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 tracking-wide float-in animation-delay-100 leading-tight">
          Trust is the Luxury <span className="gradient-text">Everyone Deserves</span>
        </h2>
        <p className="text-lg md:text-xl text-zinc-300 mb-16 max-w-2xl mx-auto float-in animation-delay-200 leading-relaxed">
          With 2,000+ families served and 500+ five-star reviews, we've built our reputation on transparency, speed, and results. See why Orange County homeowners trust Enzo for their mortgage needs.
        </p>
        <div className="flex justify-center float-in animation-delay-300 mb-12 relative z-20">
          <button
            onClick={() => setIsCalculatorOpen(true)}
            className="btn-luxury inline-flex items-center gap-2 px-8 py-4 relative z-20"
            data-testid="button-why-choose-explore-options"
          >
            <Calculator className="w-5 h-5" />
            My Mortgage Options
          </button>
        </div>
        {/* Trust Strip */}
        <div className="float-in animation-delay-400">
          <TrustStrip />
        </div>
      </div>
    </section>
    </FloatInObserver>
    <Chatbot />
    {/* Home Valuation Popup - Shows after 30 seconds when user arrives */}
    <ValuationPopup delay={30} />
    {/* Manual trigger button for home valuation */}
    <ValuationPopupTrigger />
    </>
  );
}
