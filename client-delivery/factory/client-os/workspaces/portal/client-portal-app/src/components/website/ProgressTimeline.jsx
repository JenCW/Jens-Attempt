import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Circle,
  Palette,
  Code
} from "lucide-react";
import { format } from "date-fns";

const statusConfig = {
  completed: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50", badgeColor: "bg-green-100 text-green-800" },
  in_progress: { icon: Clock, color: "text-blue-500", bg: "bg-blue-50", badgeColor: "bg-blue-100 text-blue-800" },
  delayed: { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-50", badgeColor: "bg-red-100 text-red-800" },
  pending: { icon: Circle, color: "text-gray-400", bg: "bg-gray-50", badgeColor: "bg-gray-100 text-gray-800" }
};

const categoryConfig = {
  design: { icon: Palette, color: "text-purple-500", label: "Design" },
  development: { icon: Code, color: "text-green-500", label: "Development" }
};

export default function ProgressTimeline({ milestones }) {
  if (!milestones.length) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle>Development Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Circle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No milestones available yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Development Timeline
          <Badge variant="secondary">{milestones.length} milestones</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {milestones.map((milestone, index) => {
            const status = statusConfig[milestone.status] || statusConfig.pending;
            const category = categoryConfig[milestone.category] || categoryConfig.development;
            const StatusIcon = status.icon;
            const CategoryIcon = category.icon;
            
            return (
              <div key={milestone.id} className="relative">
                {index !== milestones.length - 1 && (
                  <div className="absolute left-6 top-16 w-0.5 h-12 bg-slate-200"></div>
                )}
                
                <div className="flex gap-4 p-4 rounded-lg hover:bg-slate-50/50 transition-colors border border-slate-200/50">
                  <div className={`p-3 rounded-full ${status.bg} flex-shrink-0 relative`}>
                    <StatusIcon className={`w-5 h-5 ${status.color}`} />
                    <div className={`absolute -bottom-1 -right-1 p-1 rounded-full bg-white border-2 border-white`}>
                      <CategoryIcon className={`w-3 h-3 ${category.color}`} />
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900">{milestone.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">{milestone.description}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge className={`${status.badgeColor} border text-xs`}>
                          {milestone.status.replace('_', ' ')}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {category.label}
                        </Badge>
                      </div>
                    </div>
                    
                    {milestone.progress_percentage > 0 && milestone.status !== 'completed' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Progress</span>
                          <span className="font-medium">{milestone.progress_percentage}%</span>
                        </div>
                        <Progress 
                          value={milestone.progress_percentage} 
                          className="h-2"
                        />
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      {milestone.due_date && (
                        <span>Due: {format(new Date(milestone.due_date), "MMM d, yyyy")}</span>
                      )}
                      {milestone.completion_date && (
                        <span>✓ Completed: {format(new Date(milestone.completion_date), "MMM d")}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}