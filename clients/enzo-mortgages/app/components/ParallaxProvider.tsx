"use client";

import { useEffect } from "react";

export default function ParallaxProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Disable parallax on mobile devices for better performance
    const isMobile = window.innerWidth < 768;
    if (isMobile) return;

    const handleScroll = () => {
      // Original parallax containers
      const parallaxElements = document.querySelectorAll('.parallax-container');
      parallaxElements.forEach((container) => {
        const rect = container.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        if (rect.top < viewportHeight && rect.bottom > 0) {
          const parallaxOffset = (rect.top - viewportHeight / 2) * 0.12;
          const innerWrapper = container.querySelector('div') as HTMLElement;
          if (innerWrapper) {
            innerWrapper.style.transform = `translateY(${parallaxOffset}px) scale(1.15)`;
          }
        }
      });

      // Ferrari-style parallax (smoother, more subtle)
      const ferrariParallaxElements = document.querySelectorAll('.parallax-ferrari');
      ferrariParallaxElements.forEach((container) => {
        const rect = container.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const scrollY = window.scrollY;
        const elementTop = rect.top + scrollY;
        const elementHeight = rect.height;
        const windowHeight = window.innerHeight;

        if (rect.top < windowHeight && rect.bottom > 0) {
          const scrolled = scrollY + windowHeight / 2;
          const parallaxSpeed = 0.15; // Ferrari-style slower parallax
          const offset = (scrolled - elementTop) * parallaxSpeed;
          
          const bgElement = container.querySelector('.parallax-ferrari-bg') as HTMLElement;
          if (bgElement) {
            bgElement.style.transform = `translateY(${offset}px)`;
          }
        }
      });

      // Reveal on scroll animations
      const revealElements = document.querySelectorAll('.reveal-on-scroll');
      revealElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        if (rect.top < windowHeight * 0.85 && !element.classList.contains('revealed')) {
          element.classList.add('revealed');
        }
      });
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return <>{children}</>;
}
