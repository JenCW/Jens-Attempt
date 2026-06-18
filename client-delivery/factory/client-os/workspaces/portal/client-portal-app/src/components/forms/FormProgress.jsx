import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2 } from "lucide-react";

export default function FormProgress({ sections, activeSection, completionPercentage }) {
  const activeSectionIndex = sections.findIndex(s => s.key === activeSection);

  return (
    <Card className="mb-8 bg-gradient-to-r from-gray-900 to-gray-800 text-white border-none shadow-xl">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Overall Progress</h3>
          <span className="text-lg font-bold">{completionPercentage}%</span>
        </div>
        <Progress value={completionPercentage} className="h-3 bg-white/20 mb-6" />
        
        <div className="flex justify-between items-center">
          {sections.map((section, index) => (
            <div key={section.key} className="flex flex-col items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                index <= activeSectionIndex 
                  ? 'bg-white text-gray-900' 
                  : 'bg-white/30 text-white/70'
              }`}>
                {index < activeSectionIndex ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <span className="text-sm font-bold">{index + 1}</span>
                )}
              </div>
              <span className="text-xs font-medium hidden sm:block">{section.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}