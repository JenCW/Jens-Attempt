import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Target, 
  Download, 
  Gift,
  FileText,
  Video,
  BookOpen,
  Users,
  TrendingUp,
  Plus,
  Eye
} from "lucide-react";

const leadMagnets = [
  {
    id: 1,
    title: "Ultimate Marketing Checklist",
    type: "PDF Guide",
    icon: FileText,
    conversions: 47,
    views: 234,
    rate: "20.1%",
    status: "active"
  },
  {
    id: 2,
    title: "Free Website Audit Template", 
    type: "Spreadsheet",
    icon: Target,
    conversions: 32,
    views: 189,
    rate: "16.9%",
    status: "active"
  },
  {
    id: 3,
    title: "5-Day Email Course",
    type: "Email Series",
    icon: BookOpen,
    conversions: 0,
    views: 0,
    rate: "—",
    status: "draft"
  },
  {
    id: 4,
    title: "Industry Trends Webinar",
    type: "Video",
    icon: Video,
    conversions: 0,
    views: 0,
    rate: "—", 
    status: "planned"
  }
];

const statusColors = {
  active: "bg-green-100 text-green-800 border-green-200",
  draft: "bg-yellow-100 text-yellow-800 border-yellow-200",
  planned: "bg-blue-100 text-blue-800 border-blue-200",
  paused: "bg-gray-100 text-gray-800 border-gray-200"
};

export default function LeadGenerationTools() {
  const [showCreateForm, setShowCreateForm] = useState(false);

  return (
    <div className="space-y-6">
      {/* Lead Magnet Performance */}
      <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Target className="w-6 h-6" />
            Lead Generation Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">79</div>
              <div className="text-green-100">New Leads This Month</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">18.5%</div>
              <div className="text-green-100">Avg. Conversion Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">423</div>
              <div className="text-green-100">Total Page Views</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">2</div>
              <div className="text-green-100">Active Lead Magnets</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lead Magnets Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {leadMagnets.map((magnet) => {
          const IconComponent = magnet.icon;
          return (
            <Card key={magnet.id} className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-all">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <IconComponent className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{magnet.title}</CardTitle>
                      <p className="text-sm text-slate-600">{magnet.type}</p>
                    </div>
                  </div>
                  <Badge className={`${statusColors[magnet.status]} border text-xs`}>
                    {magnet.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-slate-900">{magnet.conversions}</div>
                    <div className="text-slate-500">Conversions</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-slate-900">{magnet.views}</div>
                    <div className="text-slate-500">Views</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-slate-900">{magnet.rate}</div>
                    <div className="text-slate-500">Rate</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Analytics
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Create New Lead Magnet */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-purple-500" />
              Create New Lead Magnet
            </CardTitle>
            <Button 
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-purple-500 hover:bg-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Lead Magnet
            </Button>
          </div>
        </CardHeader>
        {showCreateForm && (
          <CardContent className="border-t border-slate-200">
            <div className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Title</label>
                  <Input placeholder="e.g., Free Marketing Template" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Type</label>
                  <select className="w-full px-3 py-2 border border-slate-300 rounded-md">
                    <option>PDF Guide</option>
                    <option>Email Course</option>
                    <option>Template</option>
                    <option>Webinar</option>
                    <option>Checklist</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Description</label>
                <Textarea 
                  placeholder="Describe what value this lead magnet provides..."
                  className="h-24"
                />
              </div>
              <div className="flex gap-3">
                <Button className="bg-purple-500 hover:bg-purple-600">
                  Create Lead Magnet
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Lead Magnet Ideas */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Lead Magnet Ideas for Your Industry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { title: "Industry Report 2024", description: "Annual trends and insights", difficulty: "Easy" },
              { title: "ROI Calculator", description: "Interactive tool for prospects", difficulty: "Medium" },
              { title: "Strategy Consultation", description: "Free 30-min session", difficulty: "High" }
            ].map((idea, index) => (
              <div key={index} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <h4 className="font-medium text-slate-900 mb-2">{idea.title}</h4>
                <p className="text-sm text-slate-600 mb-3">{idea.description}</p>
                <div className="flex items-center justify-between">
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${
                      idea.difficulty === "Easy" ? "border-green-200 text-green-800" :
                      idea.difficulty === "Medium" ? "border-yellow-200 text-yellow-800" :
                      "border-red-200 text-red-800"
                    }`}
                  >
                    {idea.difficulty}
                  </Badge>
                  <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
                    Use Template
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}