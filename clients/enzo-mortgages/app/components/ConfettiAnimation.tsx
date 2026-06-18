"use client";

import { useEffect } from "react";

export default function ConfettiAnimation() {
  useEffect(() => {
    // Create confetti particles
    const confettiCount = 100;
    const confettiColors = ['#2fa99f', '#d4af37', '#f4d03f', '#ffffff', '#6ee7b7'];
    const confetti: Array<HTMLDivElement> = [];

    for (let i = 0; i < confettiCount; i++) {
      const particle = document.createElement('div');
      particle.style.position = 'fixed';
      particle.style.width = `${Math.random() * 10 + 5}px`;
      particle.style.height = `${Math.random() * 10 + 5}px`;
      particle.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      particle.style.left = `${Math.random() * 100}vw`;
      particle.style.top = '-10px';
      particle.style.opacity = '0.9';
      particle.style.zIndex = '1';
      particle.style.pointerEvents = 'none';
      particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';
      particle.style.boxShadow = `0 0 ${Math.random() * 10 + 5}px ${particle.style.backgroundColor}`;
      
      const rotation = Math.random() * 360;
      const duration = Math.random() * 3 + 2;
      const delay = Math.random() * 2;
      
      particle.style.transform = `rotate(${rotation}deg)`;
      particle.style.animation = `confetti-fall ${duration}s ease-out ${delay}s forwards`;
      
      document.body.appendChild(particle);
      confetti.push(particle);
    }

    // Add CSS animation if not already present
    if (!document.getElementById('confetti-styles')) {
      const style = document.createElement('style');
      style.id = 'confetti-styles';
      style.textContent = `
        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0.9;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    // Clean up after animation completes
    const maxDuration = 5; // max animation duration + delay
    const cleanup = setTimeout(() => {
      confetti.forEach(particle => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle);
        }
      });
      const styleEl = document.getElementById('confetti-styles');
      if (styleEl) {
        styleEl.remove();
      }
    }, maxDuration * 1000);

    return () => {
      clearTimeout(cleanup);
      confetti.forEach(particle => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle);
        }
      });
      const styleEl = document.getElementById('confetti-styles');
      if (styleEl) {
        styleEl.remove();
      }
    };
  }, []);

  return null;
}
