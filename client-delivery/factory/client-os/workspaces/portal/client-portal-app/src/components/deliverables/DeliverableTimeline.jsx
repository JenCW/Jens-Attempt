import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Circle,
  CalendarDays
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

const statusConfig = {
  completed: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50", badge: "bg-green-100 text-green-800" },
  in_progress: { icon: Clock, color: "text-blue-500", bg: "bg-blue-50", badge: "bg-blue-100 text-blue-800" },
  delayed: { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-50", badge: "bg-red-100 text-red-800" },
  pending: { icon: Circle, color: "text-gray-400", bg: "bg-gray-50", badge: "bg-gray-100 text-gray-800" }
};

export default function DeliverableTimeline({ title, milestones }) {
  if (!milestones || !milestones.length) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle>{title} Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No milestones defined for this deliverable yet.</p>
            <p className="text-sm text-gray-400">Check back soon for updates.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const overallProgress = Math.round(
    milestones.reduce((sum, m) => sum + (m.status === 'completed' ? 100 : m.progress_percentage || 0), 0) / milestones.length
  );

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title} Timeline</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-600">{overallProgress}% Complete</span>
            <Progress value={overallProgress} className="w-32 h-2" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-6">
          <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-slate-200" />
          {milestones.sort((a, b) => new Date(a.due_date) - new Date(b.due_date)).map((milestone) => {
            const config = statusConfig[milestone.status] || statusConfig.pending;
            const StatusIcon = config.icon;
            const daysLeft = milestone.due_date ? differenceInDays(new Date(milestone.due_date), new Date()) : null;
            
            return (
              <div key={milestone.id} className="relative flex items-start gap-4">
                <div className="z-10 flex h-10 w-10 items-center justify-center rounded-full shrink-0" style={{ backgroundColor: config.bg }}>
                  <StatusIcon className={`h-5 w-5 ${config.color}`} />
                </div>
                <div className="flex-grow space-y-2 pt-1.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900">{milestone.title}</h4>
                      <p className="text-sm text-slate-600">{milestone.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${config.badge} border text-xs`}>
                        {milestone.status.replace('_', ' ')}
                      </Badge>
                      {milestone.due_date && (
                        <Badge variant="outline" className={`text-xs ${daysLeft < 0 ? 'border-red-200 text-red-700' : 'border-slate-200'}`}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days left`}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {milestone.status === 'in_progress' && (
                    <Progress value={milestone.progress_percentage} className="h-2" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}