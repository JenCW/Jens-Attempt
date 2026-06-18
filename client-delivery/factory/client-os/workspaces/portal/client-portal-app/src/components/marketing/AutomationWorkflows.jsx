import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Zap, 
  Plus, 
  Play,
  Pause,
  Settings,
  Mail,
  Clock,
  Users,
  ArrowRight,
  Edit
} from "lucide-react";

const workflowTemplates = [
  {
    id: 1,
    name: "Welcome Series",
    description: "5-email sequence for new subscribers",
    emails: 5,
    trigger: "New signup",
    status: "draft",
    category: "onboarding"
  },
  {
    id: 2,
    name: "Abandoned Cart Recovery",
    description: "Win back potential customers",
    emails: 3,
    trigger: "Cart abandonment",
    status: "not_created",
    category: "ecommerce"
  },
  {
    id: 3,
    name: "Lead Nurturing Sequence",
    description: "Educational content for prospects",
    emails: 8,
    trigger: "Lead magnet download",
    status: "active",
    category: "nurturing"
  },
  {
    id: 4,
    name: "Re-engagement Campaign",
    description: "Bring back inactive subscribers",
    emails: 4,
    trigger: "90 days inactive",
    status: "not_created",
    category: "retention"
  }
];

const statusColors = {
  active: "bg-green-100 text-green-800 border-green-200",
  draft: "bg-yellow-100 text-yellow-800 border-yellow-200",
  paused: "bg-gray-100 text-gray-800 border-gray-200",
  not_created: "bg-blue-100 text-blue-800 border-blue-200"
};

export default function AutomationWorkflows() {
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [showEditor, setShowEditor] = useState(false);

  return (
    <div className="space-y-6">
      {/* Workflow Templates Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {workflowTemplates.map((workflow) => (
          <Card key={workflow.id} className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-all group">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="w-5 h-5 text-orange-500" />
                    {workflow.name}
                  </CardTitle>
                  <p className="text-sm text-slate-600 mt-1">{workflow.description}</p>
                </div>
                <Badge className={`${statusColors[workflow.status]} border text-xs`}>
                  {workflow.status.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-slate-900">{workflow.emails}</div>
                  <div className="text-slate-500">Emails</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-slate-900">
                    {workflow.status === "active" ? "145" : "0"}
                  </div>
                  <div className="text-slate-500">Subscribers</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-slate-900">
                    {workflow.status === "active" ? "24%" : "—"}
                  </div>
                  <div className="text-slate-500">Open Rate</div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="text-slate-600">Trigger: {workflow.trigger}</span>
              </div>

              <div className="flex gap-2">
                {workflow.status === "not_created" ? (
                  <Button 
                    className="flex-1 bg-blue-500 hover:bg-blue-600"
                    onClick={() => setShowEditor(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Workflow
                  </Button>
                ) : (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => setSelectedWorkflow(workflow)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      variant={workflow.status === "active" ? "destructive" : "default"}
                      size="sm"
                      className="px-6"
                    >
                      {workflow.status === "active" ? (
                        <><Pause className="w-4 h-4 mr-2" />Pause</>
                      ) : (
                        <><Play className="w-4 h-4 mr-2" />Start</>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Workflows Stats */}
      <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Automation Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">3</div>
              <div className="text-blue-100">Active Workflows</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">289</div>
              <div className="text-blue-100">Total Subscribers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">1,247</div>
              <div className="text-blue-100">Emails Sent</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">28%</div>
              <div className="text-blue-100">Avg. Open Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Recent Automation Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { action: "New subscriber entered Welcome Series", time: "2 minutes ago", type: "signup" },
              { action: "Lead Nurturing email #3 sent to 45 subscribers", time: "1 hour ago", type: "email" },
              { action: "Welcome Series completed by john@example.com", time: "3 hours ago", type: "completion" },
              { action: "Re-engagement workflow triggered for 12 inactive users", time: "6 hours ago", type: "trigger" }
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === "signup" ? "bg-green-400" :
                  activity.type === "email" ? "bg-blue-400" :
                  activity.type === "completion" ? "bg-purple-400" :
                  "bg-orange-400"
                }`} />
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-900">{activity.action}</div>
                  <div className="text-xs text-slate-500">{activity.time}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}