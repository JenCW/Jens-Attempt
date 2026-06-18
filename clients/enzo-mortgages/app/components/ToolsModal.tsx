"use client";

import { useState, useEffect } from "react";
import { X, Calculator, Home, TrendingUp, DollarSign, MapPin, BookOpen, Calendar, Star } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";

const MortgageCalculator = dynamic(() => import("./MortgageCalculator"), { ssr: false });

interface ToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTool?: "payment" | "affordability" | "refinance" | "down-payment" | "home-valuation" | null;
}

const tools = [
  {
    id: "payment",
    title: "Payment Calculator",
    description: "Calculate your monthly mortgage payment",
    icon: Calculator,
    component: "MortgageCalculator",
  },
  {
    id: "affordability",
    title: "How Much Can I Afford?",
    description: "See how much home you can afford",
    icon: Home,
    component: "MortgageCalculator",
  },
  {
    id: "refinance",
    title: "Refinance Savings",
    description: "Calculate refinance savings",
    icon: TrendingUp,
    component: "MortgageCalculator",
  },
  {
    id: "down-payment",
    title: "Down Payment Help",
    description: "Calculate down payment options",
    icon: DollarSign,
    href: "/tools/down-payment",
  },
  {
    id: "home-valuation",
    title: "Home Valuation",
    description: "Get your home's estimated value",
    icon: MapPin,
    href: "/tools/home-valuation",
  },
];

export default function ToolsModal({ isOpen, onClose, defaultTool = null }: ToolsModalProps) {
  const [activeTool, setActiveTool] = useState<string | null>(defaultTool);

  useEffect(() => {
    if (isOpen && defaultTool) {
      setActiveTool(defaultTool);
    } else if (!isOpen) {
      setActiveTool(null);
    }
  }, [isOpen, defaultTool]);

  if (!isOpen) return null;

  const selectedTool = tools.find(t => t.id === activeTool);

  return (
    <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative z-10 w-full max-w-6xl min-h-full md:min-h-0 md:max-h-[90vh] md:mx-4 md:my-4 bg-zinc-900 border-0 md:border border-zinc-700 rounded-none md:rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-zinc-800 sticky top-0 bg-zinc-900 z-10">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white uppercase tracking-wide">Tools</h2>
            <p className="text-zinc-400 text-xs md:text-sm mt-1">Choose a tool to get started</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-800"
            aria-label="Close tools"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {/* Tools List */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-zinc-800 overflow-y-auto p-3 md:p-4 flex-shrink-0">
            <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => {
                    if (tool.href) {
                      window.open(tool.href, '_blank');
                    } else {
                      setActiveTool(tool.id);
                    }
                  }}
                  className={`flex-shrink-0 md:w-full flex items-center md:items-start gap-2 md:gap-3 p-3 md:p-4 rounded-lg transition-all text-left ${
                    activeTool === tool.id
                      ? "bg-primary/20 border border-primary/30"
                      : "bg-zinc-800/50 border-2 border-transparent hover:bg-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  <tool.icon className={`w-4 h-4 md:w-5 md:h-5 md:mt-0.5 flex-shrink-0 ${
                    activeTool === tool.id ? "text-primary" : "text-zinc-400"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold text-xs md:text-sm whitespace-nowrap md:whitespace-normal ${
                      activeTool === tool.id ? "text-white" : "text-zinc-300"
                    }`}>
                      {tool.title}
                    </h3>
                    <p className="hidden md:block text-xs text-zinc-500 mt-0.5">
                      {tool.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Tool Content */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            {activeTool && selectedTool && selectedTool.component === "MortgageCalculator" ? (
              <div>
                <h3 className="text-xl font-bold text-white mb-4">{selectedTool.title}</h3>
                <MortgageCalculator defaultTab={activeTool as "payment" | "affordability" | "refinance"} />
              </div>
            ) : activeTool ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-zinc-400 mb-4">Opening tool in new tab...</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                  <Calculator className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Select a Tool</h3>
                  <p className="text-zinc-400">
                    Choose a tool from the sidebar to get started with your mortgage calculations.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
