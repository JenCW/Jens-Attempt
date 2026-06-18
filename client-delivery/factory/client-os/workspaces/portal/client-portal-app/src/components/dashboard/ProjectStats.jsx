import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Calendar,
  Target,
  TrendingUp,
  CheckCircle2
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function ProjectStats({ client, milestones }) {
  const completedMilestones = milestones.filter(m => m.status === "completed").length;
  const totalMilestones = milestones.length;
  
  const daysRemaining = client?.target_completion_date 
    ? differenceInDays(new Date(client.target_completion_date), new Date())
    : 0;

  const stats = [
    {
      title: "Project Timeline",
      value: daysRemaining > 0 ? `${daysRemaining} days left` : "Completed",
      icon: Calendar,
      color: "text-blue-600",
      bg: "bg-blue-50",
      description: client?.target_completion_date 
        ? `Target: ${format(new Date(client.target_completion_date), "MMM d, yyyy")}`
        : "No target set"
    },
    {
      title: "Milestones",
      value: `${completedMilestones}/${totalMilestones}`,
      icon: Target,
      color: "text-purple-600",
      bg: "bg-purple-50",
      description: `${totalMilestones - completedMilestones} remaining`
    },
    {
      title: "Services",
      value: client?.services?.length || 0,
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-50",
      description: "Active services"
    },
    {
      title: "Completion",
      value: `${Math.round((completedMilestones / (totalMilestones || 1)) * 100)}%`,
      icon: CheckCircle2,
      color: "text-orange-600",
      bg: "bg-orange-50",
      description: "Overall progress"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.description}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}