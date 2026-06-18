import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ProjectMilestone, Client, OnboardingTask } from "@/entities/all";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ClipboardList, Loader2, Folder, CheckCircle2, Clock, AlertCircle, Upload, Send, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import DeliverableTimeline from "../components/deliverables/DeliverableTimeline";
import BrandAssetManager from "../components/assets/BrandAssetManager";
import GanttTimeline from "../components/deliverables/GanttTimeline";
import MilestoneEditor from "../components/deliverables/MilestoneEditor";
import BrandDeliverableContent from "../components/deliverables/BrandDeliverableContent";
import { UploadFile } from "@/integrations/Core";

const deliverables = [
  { key: "website", label: "Website" },
  { key: "brand_guidelines", label: "Brand Guidelines" },
  { key: "logo_design", label: "Logo & Design" },
  { key: "marketing_flows", label: "AI Marketing Flows" },
  { key: "lead_generation", label: "Lead Generation" },
  { key: "digital_campaigns", label: "Digital Campaigns" },
];

const categoryConfig = {
  discovery: { 
    label: "Discovery & Strategy", 
    color: "from-purple-500 to-indigo-600",
    icon: "🎯"
  },
  brand_assets: { 
    label: "Brand Assets", 
    color: "from-pink-500 to-rose-600",
    icon: "🎨"
  },
  content: { 
    label: "Content & Copywriting", 
    color: "from-blue-500 to-cyan-600",
    icon: "✍️"
  },
  website: { 
    label: "Website Setup", 
    color: "from-green-500 to-emerald-600",
    icon: "🌐"
  },
  technical: { 
    label: "Technical Setup", 
    color: "from-orange-500 to-amber-600",
    icon: "⚙️"
  },
  payment: { 
    label: "Payment & Legal", 
    color: "from-red-500 to-pink-600",
    icon: "💳"
  }
};

const statusConfig = {
  pending: { label: "Not Started", color: "bg-gray-100 text-gray-700", icon: Clock },
  in_progress: { label: "In Progress", color: "bg-blue-100 text-blue-700", icon: Loader2 },
  completed: { label: "Completed", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  skipped: { label: "Skipped", color: "bg-gray-100 text-gray-500", icon: AlertCircle }
};

export default function DeliverablesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = new URLSearchParams(location.search).get('tab') || 'onboarding';

  const [milestones, setMilestones] = useState([]);
  const [onboardingTasks, setOnboardingTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [client, setClient] = useState(null);
  const [expandedTask, setExpandedTask] = useState(null);
  const [taskResponses, setTaskResponses] = useState({});
  const [uploading, setUploading] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [showMilestoneEditor, setShowMilestoneEditor] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const clients = await Client.list();
      if (clients.length > 0) {
        setClient(clients[0]);
        const [allMilestones, tasks] = await Promise.all([
          ProjectMilestone.filter({ client_id: clients[0].id }),
          OnboardingTask.filter({ client_id: clients[0].id }, "order")
        ]);
        setMilestones(allMilestones);
        setOnboardingTasks(tasks);
        
        // Initialize task responses
        const responses = {};
        tasks.forEach(task => {
          responses[task.id] = {
            notes: task.notes || "",
            attachment_url: task.attachment_url || ""
          };
        });
        setTaskResponses(responses);
      }
    } catch (error) {
      console.error("Error loading deliverables data:", error);
    }
    setLoading(false);
  };

  const handleFileUpload = async (taskId, file) => {
    setUploading({ ...uploading, [taskId]: true });
    try {
      const { file_url } = await UploadFile({ file });
      setTaskResponses({
        ...taskResponses,
        [taskId]: {
          ...taskResponses[taskId],
          attachment_url: file_url
        }
      });
    } catch (error) {
      console.error("Error uploading file:", error);
    }
    setUploading({ ...uploading, [taskId]: false });
  };

  const handleSubmitTask = async (taskId) => {
    setSubmitting({ ...submitting, [taskId]: true });
    try {
      const response = taskResponses[taskId];
      await OnboardingTask.update(taskId, {
        status: "completed",
        notes: response.notes,
        attachment_url: response.attachment_url,
        completed_date: new Date().toISOString()
      });
      await loadData();
    } catch (error) {
      console.error("Error submitting task:", error);
    }
    setSubmitting({ ...submitting, [taskId]: false });
  };

  const handleMarkInProgress = async (taskId) => {
    await OnboardingTask.update(taskId, { status: "in_progress" });
    await loadData();
  };

  const handleSaveMilestone = async (milestoneData) => {
    if (editingMilestone) {
      await ProjectMilestone.update(editingMilestone.id, milestoneData);
    } else {
      await ProjectMilestone.create({
        ...milestoneData,
        client_id: client.id
      });
    }
    await loadData();
  };

  const handleMilestoneClick = (milestone) => {
    setEditingMilestone(milestone);
    setShowMilestoneEditor(true);
  };

  const onboardingProgress = onboardingTasks.length > 0 
    ? Math.round((onboardingTasks.filter(t => t.status === "completed").length / onboardingTasks.length) * 100)
    : 0;

  const requiredTasksCompleted = onboardingTasks.filter(t => t.required && t.status === "completed").length;
  const requiredTasksTotal = onboardingTasks.filter(t => t.required).length;

  const tasksByCategory = onboardingTasks.reduce((acc, task) => {
    if (!acc[task.category]) acc[task.category] = [];
    acc[task.category].push(task);
    return acc;
  }, {});

  const OnboardingTaskCard = ({ task }) => {
    const isExpanded = expandedTask === task.id;
    const config = statusConfig[task.status];
    const Icon = config.icon;
    const response = taskResponses[task.id] || { notes: "", attachment_url: "" };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        layout
      >
        <Card className={`overflow-hidden transition-all ${
          task.status === "completed" ? "bg-green-50 border-green-200" : "bg-white border-gray-200"
        }`}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <CardTitle className="text-lg">{task.title}</CardTitle>
                  {task.required && (
                    <Badge className="bg-red-100 text-red-700 border-0 text-xs">
                      Required
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-600">{task.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`${config.color} border-0`}>
                  <Icon className={`w-3 h-3 mr-1 ${task.status === "in_progress" ? "animate-spin" : ""}`} />
                  {config.label}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedTask(isExpanded ? null : task.id)}
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </CardHeader>

          <AnimatePresence>
            {isExpanded && task.status !== "completed" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <CardContent className="space-y-4 pt-0">
                  {/* Notes/Response Section */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Your Response {task.required && <span className="text-red-600">*</span>}
                    </label>
                    <Textarea
                      placeholder="Add your notes, details, or responses here..."
                      value={response.notes}
                      onChange={(e) => setTaskResponses({
                        ...taskResponses,
                        [task.id]: { ...response, notes: e.target.value }
                      })}
                      className="h-24"
                    />
                  </div>

                  {/* File Upload Section */}
                  {["brand_assets", "content", "technical"].includes(task.category) && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Attach Files (Optional)
                      </label>
                      <div className="flex items-center gap-3">
                        <Input
                          type="file"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) handleFileUpload(task.id, file);
                          }}
                          disabled={uploading[task.id]}
                          className="flex-1"
                        />
                        {uploading[task.id] && (
                          <Loader2 className="w-5 h-5 animate-spin text-cyan-500" />
                        )}
                      </div>
                      {response.attachment_url && (
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>File uploaded successfully</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    {task.status === "pending" && (
                      <Button
                        onClick={() => handleMarkInProgress(task.id)}
                        variant="outline"
                        size="sm"
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        Mark In Progress
                      </Button>
                    )}
                    <Button
                      onClick={() => handleSubmitTask(task.id)}
                      disabled={submitting[task.id] || (task.required && !response.notes.trim())}
                      className="bg-green-600 hover:bg-green-700"
                      size="sm"
                    >
                      {submitting[task.id] ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Mark Complete
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Show completion info for completed tasks */}
          {task.status === "completed" && (
            <CardContent className="pt-0">
              <div className="bg-white p-4 rounded-lg border border-green-200">
                {task.notes && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-500 mb-1">Your Response:</p>
                    <p className="text-sm text-gray-700">{task.notes}</p>
                  </div>
                )}
                {task.attachment_url && (
                  <a 
                    href={task.attachment_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-cyan-600 hover:underline flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    View Attached File
                  </a>
                )}
                {task.completed_date && (
                  <p className="text-xs text-gray-500 mt-2">
                    Completed on {new Date(task.completed_date).toLocaleDateString()}
                  </p>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl shadow-lg">
              <ClipboardList className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-slate-900">Project Deliverables & Assets</h1>
              <p className="text-slate-600">Track timelines and access all your brand assets</p>
            </div>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={(tab) => navigate(`/Deliverables?tab=${tab}`)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-9 bg-white/80 backdrop-blur-sm border border-slate-200/60">
            <TabsTrigger value="onboarding" className="relative">
              Onboarding
              {onboardingProgress < 100 && (
                <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 py-0.5">
                  {requiredTasksCompleted}/{requiredTasksTotal}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            {deliverables.map(d => (
              <TabsTrigger key={d.key} value={d.key}>{d.label}</TabsTrigger>
            ))}
            <TabsTrigger value="file_library">File Library</TabsTrigger>
          </TabsList>
          
          {/* ONBOARDING CHECKLIST TAB */}
          <TabsContent value="onboarding" className="mt-6 space-y-6">
            {/* Progress Overview */}
            <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">
                      Welcome to Your Onboarding! 👋
                    </h2>
                    <p className="text-slate-600">
                      Complete these tasks to help us kick off your project
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black text-cyan-600">{onboardingProgress}%</div>
                    <p className="text-sm text-slate-600">Complete</p>
                  </div>
                </div>
                <Progress value={onboardingProgress} className="h-3 mb-4" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    {onboardingTasks.filter(t => t.status === "completed").length} of {onboardingTasks.length} tasks completed
                  </span>
                  <span className="font-bold text-cyan-600">
                    {requiredTasksCompleted} of {requiredTasksTotal} required tasks done
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Tasks by Category */}
            {Object.entries(tasksByCategory).map(([category, tasks]) => {
              const config = categoryConfig[category];
              const categoryCompleted = tasks.filter(t => t.status === "completed").length;
              const categoryProgress = Math.round((categoryCompleted / tasks.length) * 100);
              
              return (
                <div key={category}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`h-1 w-12 bg-gradient-to-r ${config.color} rounded-full`} />
                    <h3 className="text-xl font-bold text-slate-900">
                      {config.icon} {config.label}
                    </h3>
                    <Badge variant="outline" className="ml-auto">
                      {categoryCompleted}/{tasks.length} Complete
                    </Badge>
                  </div>
                  <div className="space-y-4">
                    {tasks.map(task => (
                      <OnboardingTaskCard key={task.id} task={task} />
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Completion Message */}
            {onboardingProgress === 100 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card className="bg-gradient-to-br from-green-500 to-emerald-600 border-0 text-white">
                  <CardContent className="p-8 text-center">
                    <CheckCircle2 className="w-16 h-16 mx-auto mb-4" />
                    <h2 className="text-3xl font-black mb-2">🎉 Onboarding Complete!</h2>
                    <p className="text-lg mb-6">
                      Amazing work! You've completed all your onboarding tasks. 
                      Our team is already working on your project and you'll see updates soon.
                    </p>
                    <Button className="bg-white text-green-600 hover:bg-gray-100 font-bold">
                      View Project Timeline
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </TabsContent>

          {/* TIMELINE TAB */}
          <TabsContent value="timeline" className="mt-6">
            <GanttTimeline 
              milestones={milestones}
              onMilestoneClick={handleMilestoneClick}
            />
            <div className="mt-6 flex justify-end">
              <Button
                onClick={() => {
                  setEditingMilestone(null);
                  setShowMilestoneEditor(true);
                }}
                className="bg-cyan-500 hover:bg-cyan-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Milestone
              </Button>
            </div>
          </TabsContent>

          {/* BRAND GUIDELINES TAB - Special handling for brand deliverables */}
          <TabsContent value="brand_guidelines" className="mt-6">
            <Tabs defaultValue="target_audience" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="target_audience">Target Audience</TabsTrigger>
                <TabsTrigger value="buyer_persona">Buyer Persona</TabsTrigger>
                <TabsTrigger value="brand_strategy">Brand Strategy</TabsTrigger>
              </TabsList>
              <TabsContent value="target_audience" className="mt-6">
                <BrandDeliverableContent type="target_audience" />
              </TabsContent>
              <TabsContent value="buyer_persona" className="mt-6">
                <BrandDeliverableContent type="buyer_persona" />
              </TabsContent>
              <TabsContent value="brand_strategy" className="mt-6">
                <BrandDeliverableContent type="brand_strategy" />
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* DELIVERABLE TABS */}
          {deliverables.filter(d => d.key !== 'brand_guidelines').map(d => (
            <TabsContent key={d.key} value={d.key} className="mt-6">
              <DeliverableTimeline 
                title={d.label}
                milestones={milestones.filter(m => m.deliverable === d.key)} 
              />
            </TabsContent>
          ))}

          {/* FILE LIBRARY TAB */}
          <TabsContent value="file_library" className="mt-6">
            <BrandAssetManager />
          </TabsContent>
        </Tabs>

        {/* Milestone Editor Dialog */}
        <MilestoneEditor
          milestone={editingMilestone}
          open={showMilestoneEditor}
          onClose={() => {
            setShowMilestoneEditor(false);
            setEditingMilestone(null);
          }}
          onSave={handleSaveMilestone}
        />
      </div>
    </div>
  );
}