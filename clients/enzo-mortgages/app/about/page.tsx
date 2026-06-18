import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Phone, Mail, MapPin, Award, Users, Clock, Heart, ArrowRight } from "lucide-react";
import { SiInstagram, SiGoogle, SiFacebook, SiTiktok, SiYoutube, SiLinkedin } from "react-icons/si";
import PartnershipsSection from "../components/PartnershipsSection";
import AboutVideoSection from "../components/AboutVideoSection";
import WhoWeServeSection from "../components/WhoWeServeSection";

export const metadata: Metadata = {
  title: "About Enzo | The Ferrari of Home Loans",
  description: "Meet Enzo, your trusted mortgage advisor in Orange County. With years of experience and a passion for helping families achieve homeownership.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/hero/IMG_6055.webp"
            alt="Enzo - Your trusted mortgage loan officer"
            fill
            className="object-cover"
            style={{ objectPosition: 'center top' }}
            priority 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/95 via-zinc-950/90 to-zinc-950/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/50" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase text-lg">Meet Your Loan Officer</p>
          <h1
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 uppercase tracking-wide"
            data-testid="text-about-title"
          >
            About <span className="text-emerald-300">Enzo</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            I'm Enzo, and I believe everyone deserves a trusted partner when navigating one of life's biggest financial decisions. Whether you're buying your first home or refinancing your current one, I'm here to guide you every step of the way.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
              data-testid="button-about-apply"
            >
              Get My Quote <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="tel:+19495220606"
              className="inline-flex items-center justify-center gap-2 border-2 border-zinc-600 bg-transparent px-8 py-4 text-lg font-medium text-white transition-all hover:bg-zinc-800"
              data-testid="button-about-call"
            >
              <Phone className="w-5 h-5" /> Call Me
            </a>
          </div>
        </div>
      </section>

      {/* My Story Section */}
      <section className="py-20 px-6 bg-zinc-900 relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/hero/IMG_6055.webp"
            alt="Enzo's story and journey"
            fill
            className="object-cover opacity-10"
            style={{ objectPosition: 'center top' }}
            sizes="100vw" 
          />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
                My Story
              </h2>
              <div className="space-y-6">
                <p className="text-zinc-300 leading-relaxed text-lg">
                  My journey into mortgage lending started with a simple belief: the home buying 
                  process shouldn't be stressful or confusing. Too many families feel overwhelmed 
                  by jargon, pressured by deadlines, and unsure who to trust.
                </p>
                <p className="text-zinc-400 leading-relaxed">
                  That's why I built my practice around transparency and accessibility. When you 
                  work with me, you get direct access — not a call center, not a rotating door 
                  of processors. I'm your point of contact from the first conversation through 
                  closing day and beyond.
                </p>
                <p className="text-zinc-400 leading-relaxed">
                  I take the time to understand your unique situation, explain all your options 
                  in plain language, and help you make the best decision for your family's future. 
                  Because at the end of the day, it's not just about closing a loan — it's about 
                  helping you achieve your dreams.
                </p>
              </div>
            </div>
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700 shadow-lg">
              <Image
                src="/images/hero/IMG_6062.webp"
                alt="Enzo - Your trusted mortgage advisor"
                fill
                className="object-cover"
                style={{ objectPosition: 'center top' }}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <AboutVideoSection />

      {/* What Sets Me Apart */}
      <section className="py-20 px-6 bg-zinc-900 relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/trust/IMG_6094.webp"
            alt="Happy families and successful closings"
            fill
            className="object-cover opacity-5"
            sizes="100vw" 
          />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4 uppercase tracking-wide">
            What Sets Me Apart
          </h2>
          <p className="text-zinc-400 text-center mb-12 max-w-2xl mx-auto">
            <span className="text-white font-bold">The Ferrari of Home Loans</span> means exceptional service, speed, and expertise—not higher rates or exclusivity.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="relative bg-zinc-800 p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-lg overflow-hidden">
              <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
                <Image
                  src="/images/hero/IMG_6089.webp"
                  alt="Fast closings"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 group-hover:shadow-md transition-all duration-500">
                  <Clock className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold text-white mb-3 text-lg">21-Day Closings</h3>
                <p className="text-zinc-400">Average closing time vs. industry 30-45 days</p>
              </div>
            </div>
            <div className="relative bg-zinc-800 p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-lg overflow-hidden">
              <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
                <Image
                  src="/images/context/IMG_6074.webp"
                  alt="Happy families"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 group-hover:shadow-md transition-all duration-500">
                  <Users className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold text-white mb-3 text-lg">2,000+ Families</h3>
                <p className="text-zinc-400">Served with exceptional results</p>
              </div>
            </div>
            <div className="relative bg-zinc-800 p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-lg overflow-hidden">
              <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
                <Image
                  src="/images/trust/IMG_2500.webp"
                  alt="Client reviews and testimonials"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 group-hover:shadow-md transition-all duration-500">
                  <Award className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold text-white mb-3 text-lg">500+ Reviews</h3>
                <p className="text-zinc-400">Five-star ratings from satisfied clients</p>
              </div>
            </div>
            <div className="relative bg-zinc-800 p-8 rounded-2xl border border-zinc-700 hover:border-primary/50 transition-all duration-500 group hover:shadow-lg overflow-hidden">
              <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
                <Image
                  src="/images/hero/IMG_6054.webp"
                  alt="24/7 availability"
                  fill
                  className="object-cover"
                  style={{ objectPosition: 'center top' }}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 group-hover:shadow-md transition-all duration-500">
                  <Heart className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold text-white mb-3 text-lg">24/7 Available</h3>
                <p className="text-zinc-400">Always here when you need us</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <WhoWeServeSection />

      {/* Partnerships & Recognitions - Moved from Homepage */}
      <PartnershipsSection />

      {/* The Ferrari Metaphor */}
      <section className="py-20 px-6 bg-zinc-950">
        <div className="max-w-4xl mx-auto">
          <div className="bg-zinc-900 p-8 md:p-12 rounded-2xl border border-zinc-700 shadow-lg">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
              The Ferrari of Home Loans
            </h2>
            <p className="text-zinc-300 leading-relaxed mb-6">
              Just like the Italian sports car, I believe in performance, precision, and 
              delivering an exceptional experience. When you work with me, you get speed 
              without sacrificing quality, expertise without the ego, and results that 
              exceed expectations.
            </p>
            <p className="text-zinc-400 leading-relaxed mb-8">
              Trust is the luxury everyone deserves. Let me earn yours.
            </p>
            <div className="space-y-4 pt-6 border-t border-zinc-700">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-2">Top 1% Loan Officer</h3>
                  <p className="text-zinc-400">Recognized for exceptional service and results</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-2">Bank Statement Specialist</h3>
                  <p className="text-zinc-400">Expert in non-traditional income documentation</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-white font-bold mb-2">Best Rate Guarantee</h3>
                  <p className="text-zinc-400">Access to 100+ lenders for competitive rates</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-zinc-900 border-t border-zinc-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Let's Work Together
          </h2>
          <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
            Ready to experience the Ferrari of Home Loans? Get in touch and let's discuss your mortgage goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
              data-testid="button-about-apply-cta"
            >
              Get My Quote <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="tel:+19495220606"
              className="inline-flex items-center justify-center gap-2 border-2 border-zinc-600 bg-transparent px-8 py-4 font-medium text-white transition-all hover:bg-zinc-800"
            >
              <Phone className="w-5 h-5" /> Call (949) 522-0606
            </a>
          </div>
          
          {/* Social Links */}
          <div className="flex items-center justify-center gap-3 pt-6 border-t border-zinc-700">
            <span className="text-zinc-400 text-sm font-medium mr-2">Connect with us:</span>
            <a 
              href="https://g.page/enzo-mortgages" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
              aria-label="Google My Business"
            >
              <SiGoogle className="w-5 h-5" />
            </a>
            <a 
              href="https://www.facebook.com/enzomortgages" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
              aria-label="Facebook"
            >
              <SiFacebook className="w-5 h-5" />
            </a>
            <a 
              href="https://instagram.com/enzomortgages.mortgages" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
              aria-label="Instagram"
            >
              <SiInstagram className="w-5 h-5" />
            </a>
            <a 
              href="https://www.tiktok.com/@enzomortgages" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
              aria-label="TikTok"
            >
              <SiTiktok className="w-5 h-5" />
            </a>
            <a 
              href="https://www.youtube.com/@enzomortgages" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
              aria-label="YouTube"
            >
              <SiYoutube className="w-5 h-5" />
            </a>
            <a 
              href="https://www.linkedin.com/company/enzomortgages" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
              aria-label="LinkedIn"
            >
              <SiLinkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
