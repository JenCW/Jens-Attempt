import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, differenceInDays, parseISO, isWithinInterval, isBefore, isAfter } from "date-fns";
import { motion } from "framer-motion";

const statusColors = {
  completed: "bg-green-500",
  in_progress: "bg-blue-500",
  delayed: "bg-red-500",
  pending: "bg-gray-400"
};

const statusIcons = {
  completed: CheckCircle2,
  in_progress: Clock,
  delayed: AlertCircle,
  pending: Clock
};

export default function GanttTimeline({ milestones, onMilestoneClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Calculate timeline span
  const allDates = milestones.flatMap(m => [
    m.due_date ? new Date(m.due_date) : null,
    m.completion_date ? new Date(m.completion_date) : null
  ].filter(Boolean));

  const timelineStart = allDates.length > 0 ? new Date(Math.min(...allDates)) : monthStart;
  const timelineEnd = allDates.length > 0 ? new Date(Math.max(...allDates)) : monthEnd;

  // Group milestones by deliverable
  const groupedMilestones = useMemo(() => {
    const groups = {};
    milestones.forEach(m => {
      if (!groups[m.deliverable]) {
        groups[m.deliverable] = [];
      }
      groups[m.deliverable].push(m);
    });
    return groups;
  }, [milestones]);

  // Calculate position and width for timeline bar
  const getBarStyle = (milestone) => {
    if (!milestone.due_date) return null;

    const dueDate = parseISO(milestone.due_date);
    const startDate = milestone.created_date ? parseISO(milestone.created_date) : timelineStart;
    
    const totalDays = differenceInDays(monthEnd, monthStart);
    const startOffset = differenceInDays(startDate, monthStart);
    const duration = differenceInDays(dueDate, startDate) || 1;

    const left = Math.max(0, (startOffset / totalDays) * 100);
    const width = Math.min(100 - left, (duration / totalDays) * 100);

    return {
      left: `${left}%`,
      width: `${width}%`
    };
  };

  // Check if milestone is overdue
  const isOverdue = (milestone) => {
    if (milestone.status === 'completed' || !milestone.due_date) return false;
    return isBefore(parseISO(milestone.due_date), new Date());
  };

  // Get upcoming deadlines (within 7 days)
  const upcomingDeadlines = milestones.filter(m => {
    if (!m.due_date || m.status === 'completed') return false;
    const dueDate = parseISO(m.due_date);
    const daysUntil = differenceInDays(dueDate, new Date());
    return daysUntil >= 0 && daysUntil <= 7;
  });

  return (
    <div className="space-y-6">
      {/* Deadline Alerts */}
      {upcomingDeadlines.length > 0 && (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-amber-900">Upcoming Deadlines</h3>
            </div>
            <div className="space-y-2">
              {upcomingDeadlines.map(milestone => {
                const daysUntil = differenceInDays(parseISO(milestone.due_date), new Date());
                return (
                  <div key={milestone.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{milestone.title}</p>
                      <p className="text-sm text-gray-600">{milestone.deliverable}</p>
                    </div>
                    <Badge className={daysUntil <= 2 ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}>
                      {daysUntil === 0 ? "Due Today" : `${daysUntil} days left`}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timeline View */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Project Timeline
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-medium min-w-[120px] text-center">
                {format(currentMonth, "MMMM yyyy")}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMonth(new Date())}
              >
                Today
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Header */}
          <div className="flex gap-1 mb-4 pb-2 border-b">
            {daysInMonth.map((day, index) => (
              <div
                key={index}
                className={`flex-1 text-center text-xs ${
                  isSameDay(day, new Date()) ? 'text-cyan-600 font-bold' : 'text-gray-500'
                }`}
              >
                <div>{format(day, "EEE")}</div>
                <div className={`text-lg ${isSameDay(day, new Date()) ? 'bg-cyan-500 text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto' : ''}`}>
                  {format(day, "d")}
                </div>
              </div>
            ))}
          </div>

          {/* Gantt Chart */}
          <div className="space-y-3">
            {Object.entries(groupedMilestones).map(([deliverable, items]) => (
              <div key={deliverable} className="space-y-2">
                <h4 className="text-sm font-bold text-gray-700 capitalize">
                  {deliverable.replace(/_/g, ' ')}
                </h4>
                {items.map(milestone => {
                  const barStyle = getBarStyle(milestone);
                  const Icon = statusIcons[milestone.status];
                  const overdue = isOverdue(milestone);

                  return (
                    <motion.div
                      key={milestone.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="relative h-12 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group"
                      onClick={() => onMilestoneClick && onMilestoneClick(milestone)}
                    >
                      {barStyle && (
                        <div
                          className={`absolute top-2 h-8 ${statusColors[milestone.status]} ${
                            overdue ? 'bg-red-500' : ''
                          } rounded opacity-80 group-hover:opacity-100 transition-opacity flex items-center px-2`}
                          style={barStyle}
                        >
                          <div className="flex items-center gap-2 text-white text-xs font-medium truncate">
                            <Icon className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{milestone.title}</span>
                          </div>
                        </div>
                      )}
                      {!barStyle && (
                        <div className="absolute top-2 left-2 flex items-center gap-2 text-gray-500 text-xs">
                          <Icon className="w-3 h-3" />
                          <span>{milestone.title}</span>
                          <Badge variant="outline" className="text-xs">No date set</Badge>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>

          {milestones.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No milestones to display</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-6 text-sm">
            <span className="font-medium text-gray-700">Status:</span>
            {Object.entries(statusColors).map(([status, color]) => {
              const Icon = statusIcons[status];
              return (
                <div key={status} className="flex items-center gap-2">
                  <div className={`w-4 h-4 ${color} rounded`} />
                  <Icon className="w-4 h-4 text-gray-600" />
                  <span className="capitalize text-gray-600">{status.replace('_', ' ')}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}