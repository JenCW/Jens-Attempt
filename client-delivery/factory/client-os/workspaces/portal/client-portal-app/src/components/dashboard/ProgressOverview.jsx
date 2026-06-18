
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const stages = [
  { key: "discovery", label: "Discovery", color: "bg-blue-500" }, // Note: 'color' property is not used after changes but kept for consistency with original structure
  { key: "forms", label: "Information", color: "bg-purple-500" },
  { key: "design", label: "Design", color: "bg-pink-500" },
  { key: "development", label: "Development", color: "bg-orange-500" },
  { key: "marketing", label: "Marketing", color: "bg-green-500" },
  { key: "completed", label: "Launch", color: "bg-emerald-500" }
];

export default function ProgressOverview({ progress, currentStage, nextAction }) {
  const currentStageIndex = stages.findIndex(stage => stage.key === currentStage);

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 text-white border-none shadow-2xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          How We're Doing
          <span className="text-lg font-normal opacity-90">({Math.round(progress)}% done)</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Progress value={progress} className="h-3 bg-white/20" />
          
          <div className="flex justify-between items-center">
            {stages.map((stage, index) => (
              <motion.div
                key={stage.key}
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ 
                  scale: index <= currentStageIndex ? 1.1 : 0.9,
                  opacity: index <= currentStageIndex ? 1 : 0.6
                }}
                className="flex flex-col items-center gap-2"
              >
                <div className={`w-4 h-4 rounded-full transition-colors ${
                  index <= currentStageIndex ? 'bg-white' : 'bg-white/30'
                } ${index === currentStageIndex ? 'ring-4 ring-white/50 shadow-lg' : ''}`} />
                <span className="text-xs font-medium hidden sm:block">{stage.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/20">
          <div>
            <p className="text-white/90 text-sm">What's next:</p>
            <p className="font-semibold">{nextAction.text}</p>
          </div>
          <Link to={nextAction.url}>
            <Button variant="secondary" className="bg-white text-gray-800 hover:bg-gray-100">
              Let's Go
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
