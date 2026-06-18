import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Circle
} from "lucide-react";
import { format } from "date-fns";

const statusIcons = {
  completed: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
  in_progress: { icon: Clock, color: "text-blue-500", bg: "bg-blue-50" },
  delayed: { icon: AlertCircle, color: "text-red-500", bg: "bg-red-50" },
  pending: { icon: Circle, color: "text-gray-400", bg: "bg-gray-50" }
};

const statusColors = {
  completed: "bg-green-100 text-green-800 border-green-200",
  in_progress: "bg-blue-100 text-blue-800 border-blue-200",
  delayed: "bg-red-100 text-red-800 border-red-200",
  pending: "bg-gray-100 text-gray-800 border-gray-200"
};

export default function MilestoneTimeline({ milestones }) {
  if (!milestones.length) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle>Project Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Circle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No milestones created yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Project Timeline
          <Badge variant="secondary">{milestones.length} milestones</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {milestones.map((milestone, index) => {
            const statusConfig = statusIcons[milestone.status] || statusIcons.pending;
            const StatusIcon = statusConfig.icon;
            
            return (
              <div key={milestone.id} className="relative">
                {index !== milestones.length - 1 && (
                  <div className="absolute left-6 top-12 w-0.5 h-8 bg-gray-200"></div>
                )}
                
                <div className="flex gap-4 p-4 rounded-lg hover:bg-slate-50/50 transition-colors">
                  <div className={`p-2 rounded-full ${statusConfig.bg} flex-shrink-0`}>
                    <StatusIcon className={`w-4 h-4 ${statusConfig.color}`} />
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-900">{milestone.title}</h3>
                      <Badge className={`${statusColors[milestone.status]} border text-xs`}>
                        {milestone.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-slate-600">{milestone.description}</p>
                    
                    {milestone.progress_percentage > 0 && milestone.status !== 'completed' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Progress</span>
                          <span>{milestone.progress_percentage}%</span>
                        </div>
                        <Progress value={milestone.progress_percentage} className="h-2" />
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      {milestone.due_date && (
                        <span>Due: {format(new Date(milestone.due_date), "MMM d, yyyy")}</span>
                      )}
                      {milestone.completion_date && (
                        <span>Completed: {format(new Date(milestone.completion_date), "MMM d, yyyy")}</span>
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