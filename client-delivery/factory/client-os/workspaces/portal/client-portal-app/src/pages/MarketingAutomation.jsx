import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Zap, 
  Mail, 
  Users, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Play,
  Pause,
  Settings,
  BarChart3,
  ArrowRight,
  Sparkles,
  Target
} from "lucide-react";
import { motion } from "framer-motion";

export default function MarketingAutomation() {
  const workflows = [
    {
      id: 1,
      name: "Welcome Email Sequence",
      description: "7-day nurture series for new leads",
      status: "active",
      triggers: 142,
      conversions: 34,
      conversionRate: 23.9,
      steps: 7,
      completedSteps: 7,
      lastTriggered: "2 hours ago"
    },
    {
      id: 2,
      name: "Abandoned Cart Recovery",
      description: "3-email sequence to recover lost sales",
      status: "active",
      triggers: 89,
      conversions: 28,
      conversionRate: 31.5,
      steps: 3,
      completedSteps: 3,
      lastTriggered: "5 minutes ago"
    },
    {
      id: 3,
      name: "Lead Magnet Follow-up",
      description: "Educational content for downloaded resources",
      status: "active",
      triggers: 215,
      conversions: 67,
      conversionRate: 31.2,
      steps: 5,
      completedSteps: 5,
      lastTriggered: "1 hour ago"
    },
    {
      id: 4,
      name: "Re-engagement Campaign",
      description: "Win back inactive subscribers",
      status: "paused",
      triggers: 45,
      conversions: 8,
      conversionRate: 17.8,
      steps: 4,
      completedSteps: 2,
      lastTriggered: "3 days ago"
    }
  ];

  const stats = {
    totalLeads: 1247,
    activeWorkflows: 3,
    totalConversions: 137,
    avgConversionRate: 28.6
  };

  return (
    <div className="min-h-screen bg-[#001A4D] p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden bg-gradient-to-br from-[#002B66] to-[#001A4D] rounded-3xl p-12 text-white shadow-2xl border border-cyan-500/30"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-8 h-8 text-cyan-400" />
              <h1 className="text-4xl font-black">Marketing Automations</h1>
            </div>
            <p className="text-xl text-gray-300 max-w-2xl">
              AI-powered workflows running 24/7 to nurture leads and drive conversions
            </p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-6">
          <Card className="bg-[#002B66] border-cyan-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-cyan-400" />
                <Badge className="bg-cyan-500/20 text-cyan-400 border-0">Live</Badge>
              </div>
              <p className="text-3xl font-black text-white">{stats.totalLeads}</p>
              <p className="text-sm text-gray-400">Total Leads Nurtured</p>
            </CardContent>
          </Card>

          <Card className="bg-[#002B66] border-cyan-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Zap className="w-8 h-8 text-green-400" />
                <Badge className="bg-green-500/20 text-green-400 border-0">Active</Badge>
              </div>
              <p className="text-3xl font-black text-white">{stats.activeWorkflows}</p>
              <p className="text-sm text-gray-400">Active Workflows</p>
            </CardContent>
          </Card>

          <Card className="bg-[#002B66] border-cyan-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Target className="w-8 h-8 text-yellow-400" />
                <Badge className="bg-yellow-500/20 text-yellow-400 border-0">+12%</Badge>
              </div>
              <p className="text-3xl font-black text-white">{stats.totalConversions}</p>
              <p className="text-sm text-gray-400">Total Conversions</p>
            </CardContent>
          </Card>

          <Card className="bg-[#002B66] border-cyan-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-purple-400" />
                <Badge className="bg-purple-500/20 text-purple-400 border-0">Great</Badge>
              </div>
              <p className="text-3xl font-black text-white">{stats.avgConversionRate}%</p>
              <p className="text-sm text-gray-400">Avg Conversion Rate</p>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-black text-white mb-6">Your Automation Workflows</h2>
          <div className="grid gap-6">
            {workflows.map((workflow, index) => (
              <motion.div
                key={workflow.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`bg-[#002B66] border-cyan-500/30 hover:border-cyan-500 transition-all ${
                  workflow.status === 'paused' ? 'opacity-70' : ''
                }`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-xl text-white">{workflow.name}</CardTitle>
                          <Badge className={workflow.status === 'active' 
                            ? 'bg-green-500/20 text-green-400 border-0' 
                            : 'bg-gray-500/20 text-gray-400 border-0'
                          }>
                            {workflow.status === 'active' ? (
                              <>
                                <Play className="w-3 h-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <Pause className="w-3 h-3 mr-1" />
                                Paused
                              </>
                            )}
                          </Badge>
                        </div>
                        <p className="text-gray-400">{workflow.description}</p>
                      </div>
                      <Button variant="outline" size="sm" className="border-cyan-500 text-cyan-400">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-400">Workflow Progress</span>
                          <span className="text-white font-bold">
                            {workflow.completedSteps}/{workflow.steps} steps configured
                          </span>
                        </div>
                        <Progress 
                          value={(workflow.completedSteps / workflow.steps) * 100} 
                          className="h-2 bg-gray-700"
                        />
                      </div>

                      <div className="grid md:grid-cols-4 gap-4 pt-4">
                        <div className="bg-[#001A4D] p-4 rounded-lg border border-cyan-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <Mail className="w-4 h-4 text-cyan-400" />
                            <span className="text-xs text-gray-400">Triggered</span>
                          </div>
                          <p className="text-2xl font-black text-white">{workflow.triggers}</p>
                        </div>

                        <div className="bg-[#001A4D] p-4 rounded-lg border border-cyan-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 className="w-4 h-4 text-green-400" />
                            <span className="text-xs text-gray-400">Converted</span>
                          </div>
                          <p className="text-2xl font-black text-white">{workflow.conversions}</p>
                        </div>

                        <div className="bg-[#001A4D] p-4 rounded-lg border border-cyan-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-purple-400" />
                            <span className="text-xs text-gray-400">Conv. Rate</span>
                          </div>
                          <p className="text-2xl font-black text-white">{workflow.conversionRate}%</p>
                        </div>

                        <div className="bg-[#001A4D] p-4 rounded-lg border border-cyan-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-yellow-400" />
                            <span className="text-xs text-gray-400">Last Run</span>
                          </div>
                          <p className="text-sm font-bold text-white">{workflow.lastTriggered}</p>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button className="bg-cyan-500 hover:bg-cyan-600">
                          <BarChart3 className="w-4 h-4 mr-2" />
                          View Analytics
                        </Button>
                        <Button variant="outline" className="border-cyan-500 text-cyan-400">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Optimize
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        <Card className="bg-gradient-to-r from-cyan-500 to-blue-600 border-0">
          <CardContent className="p-8">
            <div className="flex items-center justify-between text-white">
              <div>
                <h3 className="text-2xl font-black mb-2">Need a New Automation?</h3>
                <p className="text-lg opacity-90">Our team can build custom workflows for your specific needs</p>
              </div>
              <Button className="bg-white text-cyan-600 hover:bg-gray-100 font-bold">
                Request Workflow
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}