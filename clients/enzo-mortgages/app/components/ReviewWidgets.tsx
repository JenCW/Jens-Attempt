"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { Star, ChevronLeft, ChevronRight, Quote, CheckCircle } from "lucide-react";
import { SiGoogle, SiZillow } from "react-icons/si";

interface ReviewWidgetProps {
  platform: "google" | "zillow";
  rating: number;
  reviewCount: number;
  url: string;
}

function GoogleReviewWidget({ rating, reviewCount, url }: Omit<ReviewWidgetProps, "platform">) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block group"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
          <SiGoogle className="w-7 h-7 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-white text-lg font-sans">Google Reviews</h3>
          <p className="text-zinc-200 text-sm font-sans">Verified Reviews</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${
                i < Math.floor(rating)
                  ? "text-primary fill-primary"
                  : "text-zinc-200"
              }`}
              style={i < Math.floor(rating) ? {
                filter: 'drop-shadow(0 0 6px rgba(212,175,55,0.6))'
              } : {}}
            />
          ))}
        </div>
        <span className="text-2xl font-bold text-white font-sans">{rating.toFixed(1)}</span>
        <span className="text-zinc-200 text-sm font-sans">({reviewCount}+ reviews)</span>
      </div>

      <p className="text-zinc-100 text-sm mb-4 font-sans">
        Read what our clients are saying on Google
      </p>

      <div className="flex items-center gap-2 text-primary group-hover:gap-3 transition-all">
        <span className="font-semibold text-sm font-sans">View All Reviews</span>
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </a>
  );
}

function ZillowReviewWidget({ rating, reviewCount, url }: Omit<ReviewWidgetProps, "platform">) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block group"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
          <SiZillow className="w-7 h-7 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-white text-lg font-sans">Zillow Reviews</h3>
          <p className="text-zinc-200 text-sm font-sans">Premier Agent</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${
                i < Math.floor(rating)
                  ? "text-primary fill-primary"
                  : "text-zinc-200"
              }`}
              style={i < Math.floor(rating) ? {
                filter: 'drop-shadow(0 0 6px rgba(212,175,55,0.6))'
              } : {}}
            />
          ))}
        </div>
        <span className="text-2xl font-bold text-white font-sans">{rating.toFixed(1)}</span>
        <span className="text-zinc-200 text-sm font-sans">({reviewCount}+ reviews)</span>
      </div>

      <p className="text-zinc-100 text-sm mb-4 font-sans">
        See our verified Zillow Premier Agent reviews
      </p>

      <div className="flex items-center gap-2 text-primary group-hover:gap-3 transition-all">
        <span className="font-semibold text-sm font-sans">View All Reviews</span>
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </a>
  );
}

interface Testimonial {
  id: number;
  name: string;
  location: string;
  rating: number;
  text: string;
  loanType: string;
  image: string;
  outcome?: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Michael & Sarah Chen",
    location: "Irvine, CA",
    rating: 5,
    text: "As first-time buyers, we were nervous about the process. Enzo made our first home purchase feel effortless. He explained every step clearly and found us a rate we didn't think was possible—and the service was incredible!",
    loanType: "First-Time Buyer",
    image: "/images/context/IMG_6083.webp",
    outcome: "Closed in 18 days",
  },
  {
    id: 2,
    name: "David Rodriguez",
    location: "Newport Beach, CA",
    rating: 5,
    text: "As a self-employed business owner, I was told by other lenders I wouldn't qualify. Enzo found a bank statement loan that worked perfectly.",
    loanType: "Bank Statement Loan",
    image: "/images/trust/IMG_6080.webp",
    outcome: "Approved with 12 months bank statements",
  },
  {
    id: 3,
    name: "Jennifer Park",
    location: "Santa Ana, CA",
    rating: 5,
    text: "The refinance process was smooth from start to finish. We're saving $400/month on our mortgage now!",
    loanType: "Rate & Term Refinance",
    image: "/images/trust/IMG_6094.webp",
    outcome: "Saved $450/month",
  },
  {
    id: 4,
    name: "Robert & Lisa Thompson",
    location: "Anaheim, CA",
    rating: 5,
    text: "We were nervous about the jumbo loan process, but Enzo walked us through everything. His expertise is unmatched.",
    loanType: "Jumbo Loan",
    image: "/images/context/IMG_6074.webp",
    outcome: "Closed $1.2M loan in 22 days",
  },
  {
    id: 5,
    name: "Marcus Williams",
    location: "Costa Mesa, CA",
    rating: 5,
    text: "As a veteran, I wanted to use my VA benefits. Enzo helped me understand all my options and closed in just 21 days.",
    loanType: "VA Loan",
    image: "/images/hero/IMG_6062.webp",
    outcome: "Zero down, closed in 21 days",
  },
  {
    id: 6,
    name: "Amanda & James Martinez",
    location: "Garden Grove, CA",
    rating: 5,
    text: "We refinanced to consolidate debt and lower our rate. Enzo made it happen faster than we expected.",
    loanType: "Cash-Out Refinance",
    image: "/images/context/IMG_6097.webp",
    outcome: "Saved $320/month + $50K cash-out",
  },
  {
    id: 7,
    name: "Patricia & Kevin Kim",
    location: "Tustin, CA",
    rating: 5,
    text: "Enzo helped us buy our dream home with an FHA loan. The 3.5% down payment made it possible, and his guidance was invaluable throughout.",
    loanType: "FHA Loan",
    image: "/images/context/IMG_6080.webp",
    outcome: "Closed in 20 days with 3.5% down",
  },
  {
    id: 8,
    name: "Steven Chen",
    location: "Huntington Beach, CA",
    rating: 5,
    text: "I've purchased 4 investment properties with Enzo. His DSCR loan expertise has helped me grow my portfolio faster than I thought possible.",
    loanType: "DSCR Investment Loan",
    image: "/images/hero/IMG_6089.webp",
    outcome: "4 properties financed in 18 months",
  },
  {
    id: 9,
    name: "Maria & Carlos Lopez",
    location: "Fullerton, CA",
    rating: 5,
    text: "Enzo made our conventional loan process seamless. We got a great rate and closed quickly. Highly recommend!",
    loanType: "Conventional Loan",
    image: "/images/trust/IMG_6094.webp",
    outcome: "Closed in 15 days",
  },
  {
    id: 10,
    name: "Rachel Thompson",
    location: "Laguna Beach, CA",
    rating: 5,
    text: "As a foreign national, I thought buying in the US would be impossible. Enzo found a solution and made it happen!",
    loanType: "Foreign National Loan",
    image: "/images/context/IMG_6096.webp",
    outcome: "Approved with international income",
  },
  {
    id: 11,
    name: "Daniel & Emily Johnson",
    location: "Yorba Linda, CA",
    rating: 5,
    text: "We needed a streamline refinance and Enzo made it incredibly easy. Lowered our rate and payment in just 2 weeks!",
    loanType: "VA IRRRL Refinance",
    image: "/images/hero/IMG_6102.webp",
    outcome: "Saved $280/month, closed in 14 days",
  },
  {
    id: 12,
    name: "Jessica & Mark Anderson",
    location: "Orange, CA",
    rating: 5,
    text: "Enzo helped us with a fix-and-flip loan. His knowledge of investment property financing is impressive. We'll definitely work with him again.",
    loanType: "Fix & Flip Loan",
    image: "/images/context/IMG_6104.webp",
    outcome: "Funded in 10 days",
  },
  {
    id: 13,
    name: "Thomas & Linda Brown",
    location: "Mission Viejo, CA",
    rating: 5,
    text: "We were worried about our credit score, but Enzo found us an FHA loan that worked. Now we're homeowners!",
    loanType: "FHA Loan",
    image: "/images/trust/IMG_2500.webp",
    outcome: "Approved with 620 credit score",
  },
  {
    id: 14,
    name: "Christopher Martinez",
    location: "Brea, CA",
    rating: 5,
    text: "Enzo's team is responsive and professional. They answered all our questions and kept us informed every step of the way.",
    loanType: "Conventional Loan",
    image: "/images/hero/IMG_6054.webp",
    outcome: "Closed in 17 days",
  },
  {
    id: 15,
    name: "Nicole & Ryan Davis",
    location: "Aliso Viejo, CA",
    rating: 5,
    text: "We refinanced to get cash out for home improvements. Enzo got us a great rate and the process was smooth from start to finish.",
    loanType: "Cash-Out Refinance",
    image: "/images/context/IMG_6083.webp",
    outcome: "Received $75K cash-out, saved $200/month",
  },
];

export default function ReviewWidgets() {
  const [scrollPosition, setScrollPosition] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate testimonials for seamless infinite scroll
  const duplicatedTestimonials = [...testimonials, ...testimonials, ...testimonials];

  useEffect(() => {
    if (isPaused) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    const scrollSpeed = 0.5; // pixels per frame (adjust for speed)
    
    const animate = () => {
      if (scrollRef.current && !isPaused) {
        setScrollPosition((prev) => {
          const cardWidth = scrollRef.current!.children[0]?.clientWidth || 0;
          const gap = 12; // 0.75rem = 12px
          const totalWidth = cardWidth + gap;
          
          // Reset position when we've scrolled through one set
          if (prev >= totalWidth * testimonials.length) {
            return 0;
          }
          
          return prev + scrollSpeed;
        });
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPaused]);

  // Replace with actual review URLs and counts
  const googleReviews = {
    rating: 4.9,
    reviewCount: 247,
    url: "https://g.page/enzo-mortgages",
  };

  const zillowReviews = {
    rating: 5.0,
    reviewCount: 89,
    url: "#",
  };

  return (
    <section className="relative bg-zinc-900 py-12 border-y border-metallic-gold" data-testid="section-review-widgets">
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-8">
          <p className="text-primary font-semibold mb-2 tracking-widest uppercase text-sm font-sans">
            Verified Reviews
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white uppercase tracking-wide mb-4 font-sans">
            See What Clients Say
          </h2>
          <p className="text-zinc-100 text-lg max-w-2xl mx-auto font-sans leading-relaxed">
            Don't just take our word for it. Read verified reviews from real clients on Google and Zillow.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gradient-to-br from-zinc-700 via-zinc-700/95 to-zinc-700 border border-metallic-gold shadow-[0_0_30px_rgba(47,169,159,0.2)] rounded-xl p-6 hover:border-metallic-gold hover:shadow-[0_0_40px_rgba(47,169,159,0.4)] transition-all">
            <GoogleReviewWidget
              rating={googleReviews.rating}
              reviewCount={googleReviews.reviewCount}
              url={googleReviews.url}
            />
          </div>
          <div className="bg-gradient-to-br from-zinc-700 via-zinc-700/95 to-zinc-700 border border-metallic-gold shadow-[0_0_30px_rgba(47,169,159,0.2)] rounded-xl p-6 hover:border-metallic-gold hover:shadow-[0_0_40px_rgba(47,169,159,0.4)] transition-all">
            <ZillowReviewWidget
              rating={zillowReviews.rating}
              reviewCount={zillowReviews.reviewCount}
              url={zillowReviews.url}
            />
          </div>
        </div>

        {/* Stats Bar */}
        <div className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "500+", label: "Total Reviews" },
            { value: "4.9", label: "Average Rating" },
            { value: "98%", label: "5-Star Reviews" },
            { value: "2,000+", label: "Families Helped" },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-zinc-800 via-zinc-800/90 to-zinc-800 border border-metallic-gold shadow-[0_0_20px_rgba(47,169,159,0.15)] rounded-lg p-4 text-center hover:border-metallic-gold hover:shadow-[0_0_30px_rgba(47,169,159,0.3)] transition-all"
            >
              <div className="text-2xl font-bold text-primary mb-1">{stat.value}</div>
              <div className="text-zinc-100 text-xs uppercase tracking-wide">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial Slider - Continuous flowing scroll */}
        <div 
          className="relative mt-8 overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Gradient overlays for smooth fade effect */}
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-zinc-900/95 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-zinc-900/95 to-transparent z-10 pointer-events-none" />

          {/* Testimonial cards - continuous scroll */}
          <div className="overflow-hidden">
            <div 
              ref={scrollRef}
              className="flex gap-3"
              style={{ 
                transform: `translateX(-${scrollPosition}px)`,
                willChange: 'transform'
              }}
            >
              {duplicatedTestimonials.map((testimonial, index) => (
                <div 
                  key={`${testimonial.id}-${index}`}
                  className="flex-shrink-0 w-[calc(33.333%-0.5rem)] min-w-[280px]"
                >
                  <div className="relative bg-gradient-to-br from-zinc-700 via-zinc-700/95 to-zinc-700 border border-metallic-gold shadow-[0_0_25px_rgba(47,169,159,0.25)] rounded-lg p-4 h-full hover:border-metallic-gold hover:shadow-[0_0_35px_rgba(47,169,159,0.4)] hover:scale-[1.02] transition-all overflow-hidden group">
                    {/* Subtle gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {/* Quote icon */}
                    <Quote className="w-6 h-6 text-primary/40 mb-2 relative z-10" />

                    {/* Stars */}
                    <div className="flex gap-0.5 mb-2 relative z-10">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 text-primary fill-primary drop-shadow-[0_0_4px_rgba(47,169,159,0.5)]" />
                      ))}
                    </div>

                    {/* Text */}
                    <p className="text-zinc-100 leading-relaxed mb-3 text-xs line-clamp-3 relative z-10 font-sans">
                      "{testimonial.text}"
                    </p>

                    {/* Outcome Badge */}
                    {testimonial.outcome && (
                      <div className="mb-3 flex items-center gap-1.5 text-primary relative z-10">
                        <CheckCircle className="w-3 h-3 drop-shadow-[0_0_4px_rgba(47,169,159,0.5)]" />
                        <span className="text-xs font-semibold font-sans">{testimonial.outcome}</span>
                      </div>
                    )}

                    {/* Client info */}
                    <div className="flex items-center gap-2 pt-3 border-t border-metallic-gold relative z-10">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          fill
                          className="object-cover"
                          sizes="32px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-xs font-sans">
                          {testimonial.name}
                        </p>
                        <p className="text-zinc-200 text-[10px] font-sans">{testimonial.location}</p>
                      </div>
                      <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] font-medium whitespace-nowrap font-sans">
                        {testimonial.loanType}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
