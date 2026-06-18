import React, { useState, useEffect } from "react";
import { ContentRequest, Client } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sparkles, 
  Send, 
  Loader2, 
  CheckCircle2,
  XCircle,
  Clock,
  Edit,
  ThumbsUp,
  ThumbsDown,
  Calendar,
  TrendingUp,
  Target,
  Lightbulb,
  Zap,
  BarChart3,
  Users,
  Eye,
  FileText,
  Image as ImageIcon,
  Video,
  Grid3x3,
  MessageSquare,
  Download,
  Copy,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { InvokeLLM } from "@/integrations/Core";

const statusConfig = {
  pending: { icon: Clock, color: "text-gray-500", bg: "bg-gray-100", label: "Pending" },
  generating: { icon: Loader2, color: "text-cyan-500", bg: "bg-cyan-100", label: "Generating...", spin: true },
  review: { icon: Edit, color: "text-blue-500", bg: "bg-blue-100", label: "Ready for Review" },
  approved: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100", label: "Approved" },
  rejected: { icon: XCircle, color: "text-red-500", bg: "bg-red-100", label: "Needs Revision" },
  published: { icon: ThumbsUp, color: "text-purple-500", bg: "bg-purple-100", label: "Published" }
};

const contentFormats = [
  { id: "blog_post", name: "Blog Post", icon: FileText, description: "Long-form SEO content" },
  { id: "social_post", name: "Social Post", icon: MessageSquare, description: "Short engaging posts" },
  { id: "carousel", name: "Carousel", icon: Grid3x3, description: "Multi-slide visual content" },
  { id: "video_script", name: "Video Script", icon: Video, description: "YouTube/TikTok scripts" },
  { id: "email", name: "Email", icon: Send, description: "Newsletter content" },
  { id: "infographic", name: "Infographic", icon: ImageIcon, description: "Data visualization outline" }
];

export default function ContentCreator() {
  const [client, setClient] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("ai_suggest");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [generatingContent, setGeneratingContent] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  
  const [newRequest, setNewRequest] = useState({
    content_type: "blog_post",
    topic: "",
    tone: "professional",
    target_platform: "",
    scheduled_date: ""
  });

  useEffect(() => {
    loadData();
    loadAISuggestions();
  }, []);

  const loadData = async () => {
    try {
      const clients = await Client.list();
      if (clients.length > 0) {
        const currentClient = clients[0];
        setClient(currentClient);
        
        const contentRequests = await ContentRequest.filter({ client_id: currentClient.id }, "-created_date");
        setRequests(contentRequests);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
    setLoading(false);
  };

  const loadAISuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      const prompt = `You are a marketing strategist. Based on current trends in 2024, generate 6 high-impact content ideas for a business.

Consider:
- Current market trends and viral topics
- SEO opportunities
- Engagement potential
- Business relevance

For each idea, provide:
1. A catchy title
2. Brief description (1-2 sentences)
3. Target audience
4. Expected engagement level (High/Medium)
5. Content format recommendation (Blog/Social/Video/Carousel)
6. Trending keywords

Return ONLY a JSON array of 6 content ideas.`;

      const response = await InvokeLLM({
        prompt: prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            ideas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  target_audience: { type: "string" },
                  engagement_level: { type: "string" },
                  format: { type: "string" },
                  keywords: { type: "array", items: { type: "string" } },
                  trend_source: { type: "string" }
                }
              }
            }
          }
        }
      });

      setAiSuggestions(response.ideas || []);
    } catch (error) {
      console.error("Error loading AI suggestions:", error);
    }
    setLoadingSuggestions(false);
  };

  const generateContentFromIdea = async (idea) => {
    setSelectedSuggestion(idea);
    setGeneratingContent(true);
    
    try {
      const prompt = `Create detailed ${idea.format} content based on this idea:

Title: ${idea.title}
Description: ${idea.description}
Target Audience: ${idea.target_audience}
Keywords: ${idea.keywords.join(", ")}

Generate:
1. A compelling headline
2. Full content outline
3. Key points to cover
4. Call-to-action
5. SEO meta description

Format: ${idea.format}
Tone: Professional yet engaging
Length: ${idea.format === "Blog" ? "1200-1500 words outline" : idea.format === "Video" ? "2-3 minute script" : "300-500 words"}`;

      const response = await InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            headline: { type: "string" },
            outline: { type: "array", items: { type: "string" } },
            content: { type: "string" },
            call_to_action: { type: "string" },
            meta_description: { type: "string" },
            hashtags: { type: "array", items: { type: "string" } }
          }
        }
      });

      setGeneratedContent(response);
      setActiveTab("review");
    } catch (error) {
      console.error("Error generating content:", error);
    }
    setGeneratingContent(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!client) return;
    
    setSubmitting(true);
    try {
      const request = await ContentRequest.create({
        client_id: client.id,
        ...newRequest,
        status: "generating"
      });

      setNewRequest({
        content_type: "blog_post",
        topic: "",
        tone: "professional",
        target_platform: "",
        scheduled_date: ""
      });

      await loadData();
      setActiveTab("pending");
    } catch (error) {
      console.error("Error creating request:", error);
    }
    setSubmitting(false);
  };

  const handleApprove = async (requestId) => {
    await ContentRequest.update(requestId, { status: "approved" });
    await loadData();
  };

  const handleReject = async (requestId, notes) => {
    await ContentRequest.update(requestId, { 
      status: "rejected",
      client_notes: notes
    });
    await loadData();
  };

  const approveGeneratedContent = async () => {
    if (!client || !selectedSuggestion) return;
    
    setSubmitting(true);
    try {
      await ContentRequest.create({
        client_id: client.id,
        content_type: selectedSuggestion.format.toLowerCase().replace(" ", "_"),
        topic: selectedSuggestion.title,
        generated_content: generatedContent.content,
        status: "approved"
      });

      setGeneratedContent(null);
      setSelectedSuggestion(null);
      await loadData();
      setActiveTab("completed");
    } catch (error) {
      console.error("Error approving content:", error);
    }
    setSubmitting(false);
  };

  const ContentCard = ({ request }) => {
    const config = statusConfig[request.status];
    const Icon = config.icon;
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackText, setFeedbackText] = useState("");

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg mb-2">{request.topic}</CardTitle>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Badge variant="outline" className="capitalize">
                    {request.content_type.replace('_', ' ')}
                  </Badge>
                  <span>•</span>
                  <span className="capitalize">{request.tone} tone</span>
                  {request.scheduled_date && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(request.scheduled_date), 'MMM d')}
                      </div>
                    </>
                  )}
                </div>
              </div>
              <Badge className={`${config.bg} ${config.color} border-0`}>
                <Icon className={`w-3 h-3 mr-1 ${config.spin ? 'animate-spin' : ''}`} />
                {config.label}
              </Badge>
            </div>
          </CardHeader>
          
          {request.generated_content && (
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {request.generated_content}
                </p>
              </div>
              
              {request.status === "review" && (
                <div className="flex gap-3">
                  {!showFeedback ? (
                    <>
                      <Button 
                        onClick={() => handleApprove(request.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <ThumbsUp className="w-4 h-4 mr-2" />
                        Approve & Publish
                      </Button>
                      <Button 
                        onClick={() => setShowFeedback(true)}
                        variant="outline"
                        className="border-gray-300"
                      >
                        <ThumbsDown className="w-4 h-4 mr-2" />
                        Request Changes
                      </Button>
                    </>
                  ) : (
                    <div className="w-full space-y-3">
                      <Textarea
                        placeholder="What changes would you like? Be specific..."
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        className="h-24"
                      />
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => {
                            handleReject(request.id, feedbackText);
                            setShowFeedback(false);
                            setFeedbackText("");
                          }}
                          size="sm"
                        >
                          Send Feedback
                        </Button>
                        <Button 
                          onClick={() => setShowFeedback(false)}
                          variant="ghost"
                          size="sm"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {request.client_notes && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm font-medium text-amber-900 mb-1">Your Feedback:</p>
                  <p className="text-sm text-amber-800">{request.client_notes}</p>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      </motion.div>
    );
  };

  const pendingRequests = requests.filter(r => ["generating", "review"].includes(r.status));
  const completedRequests = requests.filter(r => ["approved", "published"].includes(r.status));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-cyan-50/30 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden bg-gradient-to-br from-cyan-900 via-blue-900 to-indigo-900 rounded-3xl p-12 text-white shadow-2xl"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&h=800&fit=crop')] opacity-10 bg-cover" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-8 h-8" />
              <h1 className="text-4xl font-black">AI Content Studio</h1>
            </div>
            <p className="text-xl text-cyan-300 mb-6">
              AI-powered content suggestions based on trends, competitors & your performance
            </p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm border border-gray-200/60">
            <TabsTrigger value="ai_suggest">AI Suggestions</TabsTrigger>
            <TabsTrigger value="create">Manual Create</TabsTrigger>
            <TabsTrigger value="pending">
              Pending Review {pendingRequests.length > 0 && `(${pendingRequests.length})`}
            </TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          {/* AI SUGGESTIONS TAB */}
          <TabsContent value="ai_suggest" className="mt-6">
            <div className="space-y-6">
              {/* Performance Insights */}
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    Performance Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-gray-600">Top Performing</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">Video content</p>
                      <p className="text-xs text-gray-500">47% higher engagement</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-gray-600">Best Time</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">Tuesday 10am</p>
                      <p className="text-xs text-gray-500">2.3x more reach</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-medium text-gray-600">Trending Topic</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">AI & Automation</p>
                      <p className="text-xs text-gray-500">+156% search volume</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Suggestions Grid */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">AI-Powered Content Ideas</h2>
                <Button 
                  onClick={loadAISuggestions}
                  disabled={loadingSuggestions}
                  variant="outline"
                  className="gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingSuggestions ? 'animate-spin' : ''}`} />
                  Refresh Ideas
                </Button>
              </div>

              {loadingSuggestions ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1,2,3,4,5,6].map(i => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                        <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {aiSuggestions.map((idea, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="group hover:shadow-2xl transition-all cursor-pointer border-2 border-transparent hover:border-cyan-500">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-3 mb-4">
                            <div className={`p-2 rounded-lg ${
                              idea.engagement_level === 'High' ? 'bg-green-100' : 'bg-blue-100'
                            }`}>
                              <Lightbulb className={`w-5 h-5 ${
                                idea.engagement_level === 'High' ? 'text-green-600' : 'text-blue-600'
                              }`} />
                            </div>
                            <Badge className={`${
                              idea.engagement_level === 'High' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                            } border-0`}>
                              {idea.engagement_level} Engagement
                            </Badge>
                          </div>
                          
                          <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                            {idea.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                            {idea.description}
                          </p>

                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Users className="w-3 h-3" />
                              <span>{idea.target_audience}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <FileText className="w-3 h-3" />
                              <span>{idea.format}</span>
                            </div>
                            {idea.trend_source && (
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <TrendingUp className="w-3 h-3" />
                                <span>{idea.trend_source}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {idea.keywords.slice(0, 3).map((keyword, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>

                          <Button 
                            onClick={() => generateContentFromIdea(idea)}
                            disabled={generatingContent}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600"
                          >
                            {generatingContent && selectedSuggestion === idea ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Generate Content
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* MANUAL CREATE TAB */}
          <TabsContent value="create" className="mt-6">
            <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60">
              <CardHeader>
                <CardTitle>Create Custom Content</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Content Format Selection */}
                  <div className="space-y-3">
                    <Label>Content Format</Label>
                    <div className="grid md:grid-cols-3 gap-3">
                      {contentFormats.map((format) => {
                        const Icon = format.icon;
                        return (
                          <div
                            key={format.id}
                            onClick={() => setNewRequest({...newRequest, content_type: format.id})}
                            className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                              newRequest.content_type === format.id
                                ? 'border-cyan-500 bg-cyan-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <Icon className="w-6 h-6 text-cyan-600 mb-2" />
                            <h4 className="font-bold text-sm text-gray-900">{format.name}</h4>
                            <p className="text-xs text-gray-500">{format.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Topic / Brief</Label>
                    <Textarea
                      placeholder="What should this content be about? The more detail, the better the AI can help."
                      value={newRequest.topic}
                      onChange={(e) => setNewRequest({...newRequest, topic: e.target.value})}
                      className="h-32"
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tone</Label>
                      <Select
                        value={newRequest.tone}
                        onValueChange={(value) => setNewRequest({...newRequest, tone: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                          <SelectItem value="friendly">Friendly</SelectItem>
                          <SelectItem value="authoritative">Authoritative</SelectItem>
                          <SelectItem value="playful">Playful</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Target Platform (Optional)</Label>
                      <Input
                        placeholder="e.g., LinkedIn, Instagram, Blog"
                        value={newRequest.target_platform}
                        onChange={(e) => setNewRequest({...newRequest, target_platform: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Schedule For (Optional)</Label>
                    <Input
                      type="date"
                      value={newRequest.scheduled_date}
                      onChange={(e) => setNewRequest({...newRequest, scheduled_date: e.target.value})}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={submitting || !newRequest.topic}
                    className="w-full bg-cyan-500 hover:bg-cyan-600"
                    size="lg"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Creating your content...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 mr-2" />
                        Generate Content
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* PENDING REVIEW TAB */}
          <TabsContent value="pending" className="mt-6">
            <div className="space-y-4">
              <AnimatePresence>
                {pendingRequests.length === 0 ? (
                  <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60">
                    <CardContent className="py-12 text-center">
                      <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
                      <p className="text-gray-600">No content waiting for review</p>
                    </CardContent>
                  </Card>
                ) : (
                  pendingRequests.map(request => (
                    <ContentCard key={request.id} request={request} />
                  ))
                )}
              </AnimatePresence>
            </div>
          </TabsContent>

          {/* COMPLETED TAB */}
          <TabsContent value="completed" className="mt-6">
            <div className="space-y-4">
              {completedRequests.length === 0 ? (
                <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60">
                  <CardContent className="py-12 text-center">
                    <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No completed content yet</h3>
                    <p className="text-gray-600">Approved content will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                completedRequests.map(request => (
                  <ContentCard key={request.id} request={request} />
                ))
              )}
            </div>
          </TabsContent>

          {/* REVIEW GENERATED CONTENT TAB */}
          <TabsContent value="review" className="mt-6">
            {generatedContent && selectedSuggestion && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card className="bg-white border-0 shadow-2xl">
                  <CardHeader className="border-b bg-gradient-to-r from-cyan-50 to-blue-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-2xl mb-2">{generatedContent.headline}</CardTitle>
                        <p className="text-sm text-gray-600">{selectedSuggestion.title}</p>
                      </div>
                      <Badge className="bg-cyan-500 text-white border-0">
                        {selectedSuggestion.format}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-8 space-y-6">
                    {/* Meta Description */}
                    <div>
                      <Label className="text-lg font-bold mb-2 block">Meta Description</Label>
                      <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{generatedContent.meta_description}</p>
                    </div>

                    {/* Outline */}
                    <div>
                      <Label className="text-lg font-bold mb-2 block">Content Outline</Label>
                      <div className="space-y-2">
                        {generatedContent.outline.map((point, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <Badge className="bg-cyan-500 text-white">{index + 1}</Badge>
                            <p className="text-gray-700 flex-1">{point}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Full Content */}
                    <div>
                      <Label className="text-lg font-bold mb-2 block">Full Content</Label>
                      <div className="bg-gray-50 p-6 rounded-lg border-2 border-gray-200">
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                          {generatedContent.content}
                        </p>
                      </div>
                    </div>

                    {/* CTA */}
                    <div>
                      <Label className="text-lg font-bold mb-2 block">Call-to-Action</Label>
                      <p className="text-gray-700 bg-amber-50 p-4 rounded-lg border-2 border-amber-200 font-medium">
                        {generatedContent.call_to_action}
                      </p>
                    </div>

                    {/* Hashtags */}
                    {generatedContent.hashtags && (
                      <div>
                        <Label className="text-lg font-bold mb-2 block">Suggested Hashtags</Label>
                        <div className="flex flex-wrap gap-2">
                          {generatedContent.hashtags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-sm">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-6 border-t">
                      <Button 
                        onClick={approveGeneratedContent}
                        disabled={submitting}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-lg py-6"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Approving...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-5 h-5 mr-2" />
                            Approve & Save
                          </>
                        )}
                      </Button>
                      <Button 
                        onClick={() => {
                          setGeneratedContent(null);
                          setSelectedSuggestion(null);
                          setActiveTab("ai_suggest");
                        }}
                        variant="outline"
                        className="flex-1 text-lg py-6"
                      >
                        <XCircle className="w-5 h-5 mr-2" />
                        Discard & Go Back
                      </Button>
                      <Button 
                        onClick={() => generateContentFromIdea(selectedSuggestion)}
                        variant="outline"
                        className="text-lg py-6"
                        disabled={generatingContent}
                      >
                        <RefreshCw className={`w-5 h-5 mr-2 ${generatingContent ? 'animate-spin' : ''}`} />
                        Regenerate
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}