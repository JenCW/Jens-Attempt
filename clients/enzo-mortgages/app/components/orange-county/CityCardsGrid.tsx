"use client";

import { MapPin } from "lucide-react";

interface CityCard {
  city: string;
  description: string;
}

interface CityCardsGridProps {
  cities: CityCard[];
}

export default function CityCardsGrid({ cities }: CityCardsGridProps) {
  return (
    <div className="grid md:grid-cols-4 gap-6">
      {cities.map((area, i) => (
        <div 
          key={i} 
          className="group relative bg-zinc-800 border border-metallic-gold p-6 rounded-lg overflow-hidden transition-all duration-500 hover:shadow-[0_0_40px_rgba(212,175,55,0.5)] cursor-pointer h-full"
          style={{
            transform: 'perspective(1000px)',
            transformStyle: 'preserve-3d',
          }}
          onMouseMove={(e) => {
            const card = e.currentTarget;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.02)`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
          }}
        >
          {/* Hover effect overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#d4af37]/10 via-transparent to-[#d4af37]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Content */}
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-[#d4af37] group-hover:text-[#f4d03f] transition-colors duration-300" />
              <h3 className="font-bold text-white text-lg group-hover:text-[#d4af37] transition-colors duration-300">{area.city}</h3>
            </div>
            <p className="text-zinc-400 text-sm group-hover:text-zinc-300 transition-colors duration-300">{area.description}</p>
          </div>
          
          {/* Shine effect on hover */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          
          {/* Gold glow border on hover */}
          <div className="absolute inset-0 rounded-lg border-2 border-transparent group-hover:border-[#d4af37]/50 transition-all duration-500 pointer-events-none" />
        </div>
      ))}
    </div>
  );
}
