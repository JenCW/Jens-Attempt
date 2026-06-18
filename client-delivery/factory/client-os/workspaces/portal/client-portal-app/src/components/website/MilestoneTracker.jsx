import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Target,
  CheckCircle2,
  Clock,
  Calendar
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function MilestoneTracker({ milestones }) {
  const upcomingMilestones = milestones
    .filter(m => m.status !== "completed")
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 3);

  const completedCount = milestones.filter(m => m.status === "completed").length;
  const totalCount = milestones.length;
  const overallProgress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Milestone Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">
                {completedCount}/{totalCount}
              </div>
              <p className="text-indigo-100">Milestones Complete</p>
            </div>
            <Progress 
              value={overallProgress} 
              className="h-3 bg-white/20" 
            />
            <div className="text-center text-sm text-indigo-100">
              {Math.round(overallProgress)}% Overall Progress
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Upcoming Milestones
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {upcomingMilestones.length > 0 ? (
              upcomingMilestones.map((milestone) => {
                const daysUntilDue = milestone.due_date 
                  ? differenceInDays(new Date(milestone.due_date), new Date())
                  : null;
                
                return (
                  <div key={milestone.id} className="p-3 border border-slate-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-slate-900 text-sm">
                        {milestone.title}
                      </h4>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          daysUntilDue < 0 ? 'border-red-200 text-red-800' :
                          daysUntilDue <= 7 ? 'border-yellow-200 text-yellow-800' :
                          'border-blue-200 text-blue-800'
                        }`}
                      >
                        {milestone.due_date && (
                          daysUntilDue < 0 ? `${Math.abs(daysUntilDue)} days overdue` :
                          daysUntilDue === 0 ? 'Due today' :
                          `${daysUntilDue} days left`
                        )}
                      </Badge>
                    </div>
                    
                    {milestone.progress_percentage > 0 && (
                      <div className="space-y-1">
                        <Progress 
                          value={milestone.progress_percentage} 
                          className="h-2"
                        />
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>{milestone.progress_percentage}% complete</span>
                          {milestone.due_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(milestone.due_date), "MMM d")}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-slate-600">All milestones completed!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}