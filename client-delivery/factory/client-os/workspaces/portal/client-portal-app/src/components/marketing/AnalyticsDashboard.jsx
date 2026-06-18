import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  TrendingUp,
  Users,
  Mail,
  Target,
  DollarSign,
  Eye,
  MousePointer
} from "lucide-react";

const metrics = [
  {
    title: "Website Visitors",
    value: "2,847",
    change: "+12.5%",
    trend: "up",
    icon: Users,
    color: "text-blue-600",
    bgColor: "bg-blue-100"
  },
  {
    title: "Email Subscribers",
    value: "347",
    change: "+8.2%", 
    trend: "up",
    icon: Mail,
    color: "text-green-600",
    bgColor: "bg-green-100"
  },
  {
    title: "Conversion Rate",
    value: "3.2%",
    change: "+0.8%",
    trend: "up", 
    icon: Target,
    color: "text-purple-600",
    bgColor: "bg-purple-100"
  },
  {
    title: "Revenue Generated",
    value: "$12,450",
    change: "+22.1%",
    trend: "up",
    icon: DollarSign,
    color: "text-orange-600", 
    bgColor: "bg-orange-100"
  }
];

const topPages = [
  { page: "/homepage", views: 1247, conversions: 43, rate: "3.4%" },
  { page: "/services", views: 892, conversions: 28, rate: "3.1%" },
  { page: "/about", views: 654, conversions: 15, rate: "2.3%" },
  { page: "/contact", views: 423, conversions: 31, rate: "7.3%" },
  { page: "/blog", views: 387, conversions: 8, rate: "2.1%" }
];

const trafficSources = [
  { source: "Organic Search", visitors: 1247, percentage: 43.8 },
  { source: "Direct", visitors: 892, percentage: 31.3 },
  { source: "Social Media", visitors: 434, percentage: 15.2 },
  { source: "Email", visitors: 187, percentage: 6.6 },
  { source: "Referrals", visitors: 87, percentage: 3.1 }
];

export default function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <Card key={index} className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{metric.title}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{metric.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600 font-medium">{metric.change}</span>
                    <span className="text-sm text-slate-500">vs last month</span>
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${metric.bgColor}`}>
                  <metric.icon className={`w-6 h-6 ${metric.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics Overview */}
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            Marketing Analytics Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">89</div>
              <div className="text-indigo-100">New Leads This Month</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">$4,250</div>
              <div className="text-indigo-100">Marketing ROI</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">34%</div>
              <div className="text-indigo-100">Email Open Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Pages */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-500" />
              Top Performing Pages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPages.map((page, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-slate-900">{page.page}</div>
                    <div className="text-sm text-slate-500">
                      {page.views} views • {page.conversions} conversions
                    </div>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                    {page.rate}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Traffic Sources */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MousePointer className="w-5 h-5 text-green-500" />
              Traffic Sources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trafficSources.map((source, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">{source.source}</span>
                    <span className="text-sm text-slate-900 font-semibold">{source.visitors}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${source.percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-500">{source.percentage}% of total traffic</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goal Tracking */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" />
            Marketing Goals & Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-4 border border-slate-200 rounded-lg">
              <div className="text-2xl font-bold text-slate-900 mb-2">142%</div>
              <div className="text-sm font-medium text-slate-700 mb-1">Lead Generation Goal</div>
              <div className="text-xs text-slate-500">Target: 100/month | Actual: 142</div>
              <Badge className="mt-2 bg-green-100 text-green-800">Exceeded</Badge>
            </div>
            <div className="text-center p-4 border border-slate-200 rounded-lg">
              <div className="text-2xl font-bold text-slate-900 mb-2">87%</div>
              <div className="text-sm font-medium text-slate-700 mb-1">Email Subscriber Goal</div>
              <div className="text-xs text-slate-500">Target: 500 | Current: 435</div>
              <Badge className="mt-2 bg-yellow-100 text-yellow-800">In Progress</Badge>
            </div>
            <div className="text-center p-4 border border-slate-200 rounded-lg">
              <div className="text-2xl font-bold text-slate-900 mb-2">78%</div>
              <div className="text-sm font-medium text-slate-700 mb-1">Website Traffic Goal</div>
              <div className="text-xs text-slate-500">Target: 5000/month | Current: 3900</div>
              <Badge className="mt-2 bg-blue-100 text-blue-800">On Track</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}