"use client";

import { useEffect } from "react";

/**
 * Global scroll animation provider that automatically applies
 * fade-in-up animations to ALL sections and their children
 * across the entire website for an airy, elegant feel.
 */
export default function GlobalScrollAnimations() {
  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1, // Balanced threshold
        rootMargin: "100px 0px 0px 0px", // Trigger earlier - 100px before element enters viewport
      }
    );

    // Function to recursively add float-in to all elements
    const addFloatInToElement = (element: Element, delay: number = 0) => {
      // Skip if already has float-in or explicitly marked to skip
      if (element.classList.contains("float-in") || element.classList.contains("no-float-in")) {
        return;
      }

      // Skip absolute positioned backgrounds and overlays
      const computedStyle = window.getComputedStyle(element);
      if (computedStyle.position === "absolute" && 
          (element.classList.contains("absolute") || 
           element.getAttribute("aria-hidden") === "true")) {
        return;
      }

      // Add float-in to the element
      element.classList.add("float-in");
      if (delay > 0) {
        (element as HTMLElement).style.setProperty("--animation-delay", `${delay}ms`);
      }
      observer.observe(element);
    };

    // Function to check if a div is a container (not a text wrapper)
    const isContainer = (div: Element): boolean => {
      const classList = Array.from(div.classList);
      const hasContainerClass = classList.some(cls => 
        cls.includes('max-w-') || 
        cls.includes('container') || 
        cls === 'grid' || 
        cls === 'flex' ||
        cls.includes('mx-auto')
      );
      
      // Must have multiple children to be considered a container
      const hasMultipleChildren = div.children.length > 1;
      
      return hasContainerClass || hasMultipleChildren;
    };

    // Function to observe elements - ONLY animate containers, not individual elements
    const observeElements = () => {
      // Find ALL sections, excluding only those explicitly marked
      const allSections = document.querySelectorAll("section:not(.no-float-in)");
      const sections = Array.from(allSections).filter((section) => {
        // Exclude sections inside header or footer
        const header = document.querySelector("header");
        const footer = document.querySelector("footer");
        const isInHeader = header && header.contains(section);
        const isInFooter = footer && footer.contains(section);
        return !isInHeader && !isInFooter;
      });
      
      sections.forEach((section) => {
        // Add float-in to section itself (main container)
        if (!section.classList.contains("float-in")) {
          section.classList.add("float-in", "section-fade-in");
          observer.observe(section);
        }

        // Only animate direct child divs that are clearly containers
        // This avoids animating individual text elements, headings, paragraphs, etc.
        const directChildDivs = Array.from(section.children).filter(
          (child) => child.tagName === "DIV"
        ) as HTMLDivElement[];
        
        directChildDivs.forEach((div) => {
          // Skip if explicitly marked
          if (div.classList.contains("no-float-in") || div.classList.contains("float-in")) {
            return;
          }
          
          // Skip absolute positioned backgrounds
          const computedStyle = window.getComputedStyle(div);
          if (computedStyle.position === "absolute" && 
              (div.getAttribute("aria-hidden") === "true" || 
               div.classList.contains("absolute"))) {
            return;
          }
          
          // Only animate if it's a real container
          if (isContainer(div)) {
            addFloatInToElement(div);
          }
        });
      });

      // Also observe manually marked elements
      const manualElements = document.querySelectorAll(".float-in:not(.visible)");
      manualElements.forEach((el) => observer.observe(el));
    };

    // Wait for DOM to be fully loaded
    const initAnimations = () => {
      observeElements();
    };

    // Run immediately and once more after DOM is ready
    initAnimations();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAnimations);
    } else {
      setTimeout(initAnimations, 50);
    }

    // Re-observe when new content is added (for dynamic pages) - debounced for performance
    let mutationTimeout: NodeJS.Timeout;
    const mutationObserver = new MutationObserver(() => {
      clearTimeout(mutationTimeout);
      mutationTimeout = setTimeout(observeElements, 200); // Debounce to reduce CPU usage
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: false, // Only observe direct children, not deep subtree
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null; // This component doesn't render anything
}
