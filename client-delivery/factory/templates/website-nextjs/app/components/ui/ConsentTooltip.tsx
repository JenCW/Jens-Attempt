"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

const TooltipProvider = TooltipPrimitive.Provider;
const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipContent = TooltipPrimitive.Content;

interface ConsentTooltipProps {
  /**
   * Optional custom className for the trigger icon
   */
  className?: string;
  /**
   * Optional custom content. Defaults to standard consent messaging text.
   */
  content?: string;
}

const defaultContent =
  "You must provide proof of consent to receive messaging collected from the consumer, which can be a link to a website where the consumer gives consent, a hosted image file that demonstrates a screenshot, or a link to a document that tells the story of the opt-in. Multiple URLs are allowed. Any URL submitted must be reachable, resolvable and of access to the public.";

/**
 * ConsentTooltip - A reusable tooltip component for displaying consent messaging requirements
 * 
 * Features:
 * - Accessible (keyboard navigable, screen reader friendly)
 * - Auto-positioning to avoid viewport edges
 * - Dark blue-grey background with white text
 * - Info icon trigger
 * 
 * @example
 * ```tsx
 * <ConsentTooltip />
 * 
 * // With custom content
 * <ConsentTooltip content="Custom consent message here" />
 * 
 * // Next to a label
 * <label>
 *   Onsent (opt-in) collected
 *   <ConsentTooltip />
 * </label>
 * ```
 */
export default function ConsentTooltip({
  className,
  content = defaultContent,
}: ConsentTooltipProps) {
  return (
    <TooltipProvider delayDuration={200}>
      <TooltipRoot>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex items-center justify-center rounded-full outline-none",
              "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              "text-primary hover:text-primary/80 transition-colors",
              "aria-[expanded=true]:text-primary/80",
              className
            )}
            aria-label="Consent messaging requirements information"
            aria-describedby="consent-tooltip-content"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent
          id="consent-tooltip-content"
          side="top"
          sideOffset={8}
          align="start"
          className={cn(
            "z-50 max-w-sm rounded-md",
            "bg-slate-700 text-white text-sm",
            "px-4 py-3 shadow-lg",
            "border border-slate-600",
            "animate-in fade-in-0 zoom-in-95",
            "data-[side=bottom]:slide-in-from-top-2",
            "data-[side=left]:slide-in-from-right-2",
            "data-[side=right]:slide-in-from-left-2",
            "data-[side=top]:slide-in-from-bottom-2"
          )}
        >
          <p className="leading-relaxed">{content}</p>
          <TooltipPrimitive.Arrow className="fill-slate-700" />
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
