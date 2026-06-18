import React, { useState, useEffect } from "react";
import { Client, Report } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Users,
  MousePointerClick,
  ShoppingCart,
  Download,
  Calendar,
  BarChart3,
  Zap,
  Target,
  Mail,
  Eye,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Search
} from "lucide-react";
import { motion } from "framer-motion";
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { format } from "date-fns";

export default function Reports() {
  const [client, setClient] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("30days");
  const [activeTab, setActiveTab] = useState("performance");

  useEffect(() => {
    loadData();
    
    // Check URL for tab parameter
    const urlParams = new URLSearchParams(window.location.search);
    const tab = urlParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, []);

  const loadData = async () => {
    try {
      const clients = await Client.list();
      if (clients.length > 0) {
        const currentClient = clients[0];
        setClient(currentClient);
        
        const clientReports = await Report.filter({ client_id: currentClient.id }, "-created_date");
        setReports(clientReports);
      }
    } catch (error) {
      console.error("Error loading reports:", error);
    }
    setLoading(false);
  };

  // Mock data - replace with real data
  const revenueData = [
    { month: 'Jan', revenue: 32000, leads: 45, conversions: 12 },
    { month: 'Feb', revenue: 38000, leads: 52, conversions: 15 },
    { month: 'Mar', revenue: 41000, leads: 61, conversions: 18 },
    { month: 'Apr', revenue: 45000, leads: 68, conversions: 21 },
    { month: 'May', revenue: 48000, leads: 74, conversions: 24 },
    { month: 'Jun', revenue: 52000, leads: 82, conversions: 27 }
  ];

  const trafficSources = [
    { name: 'Organic Search', value: 42, color: '#10b981' },
    { name: 'Social Media', value: 28, color: '#3b82f6' },
    { name: 'Direct', value: 18, color: '#8b5cf6' },
    { name: 'Referral', value: 12, color: '#f59e0b' }
  ];

  const socialPerformance = [
    { platform: 'Instagram', posts: 24, engagement: 8.4, reach: 12500 },
    { platform: 'Facebook', posts: 20, engagement: 5.2, reach: 8300 },
    { platform: 'LinkedIn', posts: 16, engagement: 12.1, reach: 6800 },
    { platform: 'Twitter', posts: 28, engagement: 3.8, reach: 4200 }
  ];

  const kpis = {
    revenue: { value: 52000, change: 14.2, trend: 'up' },
    leads: { value: 82, change: 10.8, trend: 'up' },
    conversion: { value: 32.9, change: 5.4, trend: 'up' },
    roi: { value: 342, change: 23.1, trend: 'up' },
    websiteVisits: { value: 12453, change: 18.7, trend: 'up' },
    avgOrderValue: { value: 634, change: -2.3, trend: 'down' }
  };

  // Competitive Analysis Data
  const competitors = [
    {
      name: "Competitor A",
      website: "competitor-a.com",
      strengths: ["Strong SEO presence", "High social media engagement", "Excellent customer reviews"],
      weaknesses: ["Outdated website design", "Limited mobile optimization", "Slow response time"],
      pricing: "Premium ($$$)",
      marketShare: 28,
      rating: 4.2
    },
    {
      name: "Competitor B", 
      website: "competitor-b.com",
      strengths: ["Competitive pricing", "Fast delivery", "Wide product range"],
      weaknesses: ["Poor brand recognition", "Low social presence", "Generic messaging"],
      pricing: "Budget ($)",
      marketShare: 18,
      rating: 3.8
    },
    {
      name: "Competitor C",
      website: "competitor-c.com", 
      strengths: ["Innovative features", "Strong brand identity", "Excellent UX"],
      weaknesses: ["Higher prices", "Limited reach", "New to market"],
      pricing: "Premium ($$$)",
      marketShare: 12,
      rating: 4.5
    }
  ];

  const competitiveRadarData = [
    { subject: 'SEO', You: 85, CompA: 92, CompB: 65, CompC: 88 },
    { subject: 'Social Media', You: 78, CompA: 95, CompB: 55, CompC: 82 },
    { subject: 'Pricing', You: 75, CompA: 60, CompB: 95, CompC: 65 },
    { subject: 'UX/Design', You: 88, CompA: 70, CompB: 60, CompC: 95 },
    { subject: 'Content', You: 82, CompA: 85, CompB: 50, CompC: 78 },
    { subject: 'Brand', You: 80, CompA: 88, CompB: 45, CompC: 90 }
  ];

  const marketInsights = [
    {
      title: "Industry Growth Trend",
      insight: "Your industry is growing at 23% year-over-year",
      impact: "high",
      action: "Expand marketing budget to capture market share during growth phase"
    },
    {
      title: "Seasonal Demand Pattern",
      insight: "Peak demand occurs in Q4 (October-December)",
      impact: "high",
      action: "Increase inventory and marketing spend 2 months before Q4"
    },
    {
      title: "Customer Behavior Shift",
      insight: "65% of your target audience now prefers mobile shopping",
      impact: "high",
      action: "Prioritize mobile-first design and mobile payment options"
    },
    {
      title: "Emerging Trend Alert",
      insight: "Video content engagement up 145% in your niche",
      impact: "medium",
      action: "Invest in short-form video content for social platforms"
    }
  ];

  const KPICard = ({ title, value, prefix = "", suffix = "", change, trend, icon: Icon, gradient }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
    >
      <Card className="relative overflow-hidden border-0 shadow-xl">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10`} />
        <CardContent className="p-6 relative">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
              <p className="text-3xl font-black text-slate-900">
                {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
              </p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {trend === 'up' ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span className={`text-sm font-bold ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}%
            </span>
            <span className="text-xs text-slate-500">vs last period</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
          <BarChart3 className="w-8 h-8 text-cyan-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/40 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900 rounded-3xl p-12 text-white shadow-2xl"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&h=800&fit=crop')] opacity-10 bg-cover" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-8 h-8" />
              <h1 className="text-4xl font-black">Reports & Analytics</h1>
            </div>
            <p className="text-xl text-cyan-300 mb-6">
              Real-time insights, competitive intelligence, and market trends
            </p>
          </div>
        </motion.div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-white/80 backdrop-blur-sm border border-slate-200/60 p-1">
            <TabsTrigger value="performance" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="competitors" className="gap-2">
              <Target className="w-4 h-4" />
              Competitive Analysis
            </TabsTrigger>
            <TabsTrigger value="market" className="gap-2">
              <Search className="w-4 h-4" />
              Market Insights
            </TabsTrigger>
          </TabsList>

          {/* PERFORMANCE TAB */}
          <TabsContent value="performance" className="mt-6 space-y-8">
            {/* KPI Overview */}
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-6">Key Metrics</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <KPICard 
                  title="Monthly Revenue"
                  value={kpis.revenue.value}
                  prefix="$"
                  change={kpis.revenue.change}
                  trend={kpis.revenue.trend}
                  icon={DollarSign}
                  gradient="from-green-500 to-emerald-600"
                />
                <KPICard 
                  title="Total Leads"
                  value={kpis.leads.value}
                  change={kpis.leads.change}
                  trend={kpis.leads.trend}
                  icon={Users}
                  gradient="from-blue-500 to-indigo-600"
                />
                <KPICard 
                  title="Conversion Rate"
                  value={kpis.conversion.value}
                  suffix="%"
                  change={kpis.conversion.change}
                  trend={kpis.conversion.trend}
                  icon={Target}
                  gradient="from-purple-500 to-pink-600"
                />
                <KPICard 
                  title="Return on Investment"
                  value={kpis.roi.value}
                  suffix="%"
                  change={kpis.roi.change}
                  trend={kpis.roi.trend}
                  icon={TrendingUp}
                  gradient="from-amber-500 to-orange-600"
                />
                <KPICard 
                  title="Website Visits"
                  value={kpis.websiteVisits.value}
                  change={kpis.websiteVisits.change}
                  trend={kpis.websiteVisits.trend}
                  icon={MousePointerClick}
                  gradient="from-cyan-500 to-blue-600"
                />
                <KPICard 
                  title="Avg. Order Value"
                  value={kpis.avgOrderValue.value}
                  prefix="$"
                  change={kpis.avgOrderValue.change}
                  trend={kpis.avgOrderValue.trend}
                  icon={ShoppingCart}
                  gradient="from-violet-500 to-purple-600"
                />
              </div>
            </div>

            {/* Revenue & Leads Chart */}
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-2xl font-black">Revenue & Lead Generation</span>
                  <Tabs value={timeframe} onValueChange={setTimeframe}>
                    <TabsList>
                      <TabsTrigger value="7days">7 Days</TabsTrigger>
                      <TabsTrigger value="30days">30 Days</TabsTrigger>
                      <TabsTrigger value="90days">90 Days</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#10b981" 
                      fillOpacity={1} 
                      fill="url(#colorRevenue)"
                      name="Revenue ($)"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="leads" 
                      stroke="#3b82f6" 
                      fillOpacity={1} 
                      fill="url(#colorLeads)"
                      name="Leads"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Traffic Sources & Social Performance */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-black">Traffic Sources</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={trafficSources}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {trafficSources.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    {trafficSources.map((source) => (
                      <div key={source.name} className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: source.color }}
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{source.value}%</p>
                          <p className="text-xs text-slate-500">{source.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-black">Social Media Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={socialPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="platform" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="engagement" fill="#3b82f6" name="Engagement %" />
                      <Bar dataKey="posts" fill="#8b5cf6" name="Posts" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* COMPETITIVE ANALYSIS TAB */}
          <TabsContent value="competitors" className="mt-6 space-y-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-6">Competitive Landscape</h2>
              
              {/* Competitive Radar Chart */}
              <Card className="border-0 shadow-xl mb-6">
                <CardHeader>
                  <CardTitle className="text-xl font-black">Performance Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <RadarChart data={competitiveRadarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar name="You" dataKey="You" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                      <Radar name="Competitor A" dataKey="CompA" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                      <Radar name="Competitor B" dataKey="CompB" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                      <Radar name="Competitor C" dataKey="CompC" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                      <Legend />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Competitor Cards */}
              <div className="grid lg:grid-cols-3 gap-6">
                {competitors.map((comp, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-0 shadow-xl h-full">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <CardTitle className="text-xl mb-1">{comp.name}</CardTitle>
                            <p className="text-sm text-slate-500">{comp.website}</p>
                          </div>
                          <Badge className="bg-slate-100 text-slate-700 border-0">
                            {comp.marketShare}% share
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <div key={i} className={`w-4 h-4 rounded-full ${i < Math.floor(comp.rating) ? 'bg-amber-400' : 'bg-slate-200'}`} />
                            ))}
                          </div>
                          <span className="text-sm font-bold">{comp.rating}</span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-xs font-bold text-slate-600 uppercase mb-2">Pricing</p>
                          <Badge className="bg-blue-100 text-blue-800 border-0">{comp.pricing}</Badge>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-green-600 uppercase mb-2 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Strengths
                          </p>
                          <ul className="space-y-1">
                            {comp.strengths.map((s, i) => (
                              <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                                <span className="text-green-500 mt-0.5">•</span>
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-red-600 uppercase mb-2 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Weaknesses
                          </p>
                          <ul className="space-y-1">
                            {comp.weaknesses.map((w, i) => (
                              <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                                <span className="text-red-500 mt-0.5">•</span>
                                {w}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* MARKET INSIGHTS TAB */}
          <TabsContent value="market" className="mt-6 space-y-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-6">Market Intelligence</h2>
              
              <div className="grid lg:grid-cols-2 gap-6">
                {marketInsights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className={`border-0 shadow-xl ${
                      insight.impact === 'high' ? 'bg-gradient-to-br from-red-50 to-orange-50' : 'bg-gradient-to-br from-blue-50 to-cyan-50'
                    }`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-xl ${
                            insight.impact === 'high' ? 'bg-red-100' : 'bg-blue-100'
                          }`}>
                            <Search className={`w-6 h-6 ${
                              insight.impact === 'high' ? 'text-red-600' : 'text-blue-600'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-black text-lg text-slate-900">{insight.title}</h3>
                              <Badge className={`${
                                insight.impact === 'high' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                              } border-0 text-xs`}>
                                {insight.impact} impact
                              </Badge>
                            </div>
                            <p className="text-slate-700 mb-4 font-medium">{insight.insight}</p>
                            <div className="bg-white p-4 rounded-lg border-2 border-slate-200">
                              <p className="text-xs font-bold text-slate-600 uppercase mb-2">Recommended Action</p>
                              <p className="text-sm text-slate-900">{insight.action}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Downloadable Reports */}
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-black">Downloadable Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reports.length > 0 ? (
                reports.map((report) => (
                  <motion.div
                    key={report.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-xl border border-slate-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-slate-900 mb-1">{report.title}</h3>
                        <p className="text-xs text-slate-500">{report.description}</p>
                      </div>
                      <Badge className="bg-cyan-100 text-cyan-800 border-0">
                        {report.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">
                      {format(new Date(report.created_date), "MMM d, yyyy")}
                    </p>
                    <a href={report.file_url} target="_blank" rel="noopener noreferrer">
                      <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600">
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </Button>
                    </a>
                  </motion.div>
                ))
              ) : (
                <>
                  {[
                    { title: "Monthly Analytics Report", category: "Analytics", date: "Jun 2024" },
                    { title: "SEO Performance", category: "SEO", date: "Jun 2024" },
                    { title: "Social Media Insights", category: "Social Media", date: "Jun 2024" },
                    { title: "Market Research Summary", category: "Research", date: "May 2024" },
                    { title: "Competitor Analysis", category: "Market Research", date: "May 2024" },
                    { title: "Q2 Growth Report", category: "Analytics", date: "Jun 2024" }
                  ].map((report, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-xl border border-slate-200"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-slate-900 mb-1">{report.title}</h3>
                          <Badge className="bg-cyan-100 text-cyan-800 border-0 text-xs">
                            {report.category}
                          </Badge>
                        </div>
                        <BarChart3 className="w-5 h-5 text-slate-400" />
                      </div>
                      <p className="text-xs text-slate-500 mb-4">{report.date}</p>
                      <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600">
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </Button>
                    </motion.div>
                  ))}
                </>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}