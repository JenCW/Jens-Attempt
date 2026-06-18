"use client";

import { useState } from "react";
import { Calculator, TrendingUp, Home, DollarSign } from "lucide-react";
import ToolsModal from "./ToolsModal";

interface ToolTriggerProps {
  tool?: "payment" | "affordability" | "refinance" | "down-payment" | null;
  variant?: "button" | "link" | "icon";
  className?: string;
  children?: React.ReactNode;
}

const toolIcons = {
  payment: Calculator,
  affordability: Home,
  refinance: TrendingUp,
  "down-payment": DollarSign,
};

export default function ToolTrigger({ 
  tool = null, 
  variant = "button",
  className = "",
  children 
}: ToolTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const Icon = tool ? toolIcons[tool] : Calculator;

  if (variant === "icon") {
    return (
      <>
        <div
          onClick={() => setIsOpen(true)}
          className={`cursor-pointer ${className}`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setIsOpen(true);
            }
          }}
          aria-label="Open calculator"
        >
          {children}
        </div>
        <ToolsModal isOpen={isOpen} onClose={() => setIsOpen(false)} defaultTool={tool} />
      </>
    );
  }

  if (variant === "link") {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className={`text-primary hover:text-primary/80 underline ${className}`}
        >
          {children || "Calculate"}
        </button>
        <ToolsModal isOpen={isOpen} onClose={() => setIsOpen(false)} defaultTool={tool} />
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors ${className}`}
      >
        <Icon className="w-4 h-4" />
        {children || "Calculate"}
      </button>
      <ToolsModal isOpen={isOpen} onClose={() => setIsOpen(false)} defaultTool={tool} />
    </>
  );
}
