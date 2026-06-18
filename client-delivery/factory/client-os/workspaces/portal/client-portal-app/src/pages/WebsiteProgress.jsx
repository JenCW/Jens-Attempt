import React, { useState, useEffect, useCallback, useRef } from "react";
import { Client, WebsiteComment, WebsitePage, DeliverableVersion, Annotation, Notification, User } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Lock,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  ThumbsUp,
  History,
  Plus,
  X,
  MapPin,
  Send,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function WebsiteProgress() {
  const [client, setClient] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [versions, setVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [annotations, setAnnotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [newAnnotation, setNewAnnotation] = useState(null);
  const [annotationText, setAnnotationText] = useState("");
  const imageRef = useRef(null);

  const loadProgressData = useCallback(async () => {
    setLoading(true);
    try {
      const [user, clients] = await Promise.all([
        User.me(),
        Client.list()
      ]);
      
      setCurrentUser(user);
      
      if (clients.length > 0) {
        const clientData = clients[0];
        setClient(clientData);

        const websitePages = await WebsitePage.filter({ client_id: clientData.id });
        setPages(websitePages);

        setSelectedPage(current => {
          const pageExists = current && websitePages.some(p => p.id === current.id);
          if (pageExists) return current;
          return websitePages.length > 0 ? websitePages[0] : null;
        });
      }
    } catch (error) {
      console.error("Error loading progress data:", error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProgressData();
  }, [loadProgressData]);

  useEffect(() => {
    if (selectedPage) {
      loadVersionsAndAnnotations();
    }
  }, [selectedPage]);

  const loadVersionsAndAnnotations = async () => {
    if (!selectedPage) return;

    try {
      const pageVersions = await DeliverableVersion.filter({
        deliverable_id: selectedPage.id,
        deliverable_type: "website_page"
      }, "-version_number");

      setVersions(pageVersions);
      
      if (pageVersions.length > 0) {
        const latestVersion = pageVersions[0];
        setSelectedVersion(latestVersion);
        
        const versionAnnotations = await Annotation.filter({
          deliverable_version_id: latestVersion.id
        });
        setAnnotations(versionAnnotations);
      } else {
        setSelectedVersion(null);
        setAnnotations([]);
      }
    } catch (error) {
      console.error("Error loading versions:", error);
    }
  };

  const handleImageClick = (e) => {
    if (!isAnnotating || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setNewAnnotation({ x, y });
  };

  const handleSubmitAnnotation = async () => {
    if (!newAnnotation || !annotationText.trim() || !selectedVersion || !currentUser) return;

    try {
      const annotation = await Annotation.create({
        client_id: client.id,
        deliverable_version_id: selectedVersion.id,
        deliverable_type: "website_page",
        position_x: newAnnotation.x,
        position_y: newAnnotation.y,
        comment: annotationText,
        author_name: currentUser.full_name,
        author_email: currentUser.email,
        status: "open",
        priority: "medium"
      });

      // Send notification to team
      await Notification.create({
        user_email: "team@brandedflow.com",
        type: "annotation_added",
        title: "New Feedback Added",
        message: `${currentUser.full_name} added feedback on ${selectedPage.title}`,
        link_url: `/website-progress?page=${selectedPage.id}`,
        client_id: client.id,
        deliverable_id: selectedPage.id,
        priority: "high"
      });

      setAnnotations([...annotations, annotation]);
      setNewAnnotation(null);
      setAnnotationText("");
      setIsAnnotating(false);
    } catch (error) {
      console.error("Error creating annotation:", error);
    }
  };

  const handleApproveVersion = async () => {
    if (!selectedVersion) return;

    try {
      await DeliverableVersion.update(selectedVersion.id, {
        status: "approved",
        reviewed_by: currentUser.email,
        approved_date: new Date().toISOString()
      });

      await WebsitePage.update(selectedPage.id, {
        feedback_status: "approved"
      });

      // Send notification to team
      await Notification.create({
        user_email: "team@brandedflow.com",
        type: "version_approved",
        title: "Version Approved! 🎉",
        message: `${currentUser.full_name} approved ${selectedPage.title} - Version ${selectedVersion.version_number}`,
        link_url: `/website-progress?page=${selectedPage.id}`,
        client_id: client.id,
        deliverable_id: selectedPage.id,
        priority: "high"
      });

      loadVersionsAndAnnotations();
      loadProgressData();
    } catch (error) {
      console.error("Error approving version:", error);
    }
  };

  const handleRejectVersion = async (feedback) => {
    if (!selectedVersion) return;

    try {
      await DeliverableVersion.update(selectedVersion.id, {
        status: "rejected",
        reviewed_by: currentUser.email,
        feedback_summary: feedback
      });

      // Send notification to team
      await Notification.create({
        user_email: "team@brandedflow.com",
        type: "version_rejected",
        title: "Revision Requested",
        message: `${currentUser.full_name} requested changes on ${selectedPage.title}`,
        link_url: `/website-progress?page=${selectedPage.id}`,
        client_id: client.id,
        deliverable_id: selectedPage.id,
        priority: "high"
      });

      loadVersionsAndAnnotations();
    } catch (error) {
      console.error("Error rejecting version:", error);
    }
  };

  const statusConfig = {
    development: { text: 'In Development', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    review_open: { text: 'Open for Review', color: 'bg-blue-100 text-blue-800', icon: MessageSquare },
    approved: { text: 'Approved', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
    archived: { text: 'Archived', color: 'bg-slate-100 text-slate-800', icon: Lock },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
          <Clock className="w-8 h-8 text-cyan-500" />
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
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1600&h=800&fit=crop')] opacity-10 bg-cover" />
          <div className="relative z-10">
            <h1 className="text-4xl font-black mb-4">Website Development</h1>
            <p className="text-xl text-cyan-300">
              Review designs, leave feedback, and track progress
            </p>
          </div>
        </motion.div>

        {/* Page Selector */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {pages.map(page => {
            const config = statusConfig[page.feedback_status];
            const Icon = config.icon;
            const isSelected = selectedPage?.id === page.id;

            return (
              <motion.div
                key={page.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedPage(page)}
              >
                <Card className={`cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-cyan-500 shadow-xl' : 'hover:shadow-lg'
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-lg">{page.title}</h3>
                      <Badge className={`${config.color} border-0`}>
                        <Icon className="w-3 h-3 mr-1" />
                        {config.text}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{page.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {selectedPage && (
          <Tabs defaultValue="current" className="w-full">
            <TabsList className="bg-white/80 backdrop-blur-sm border border-slate-200/60">
              <TabsTrigger value="current">Current Version</TabsTrigger>
              <TabsTrigger value="history">
                Version History ({versions.length})
              </TabsTrigger>
            </TabsList>

            {/* CURRENT VERSION TAB */}
            <TabsContent value="current" className="mt-6">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Preview with Annotations */}
                <div className="lg:col-span-2">
                  <Card className="border-0 shadow-2xl overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50">
                      <div className="flex items-center justify-between">
                        <CardTitle>
                          {selectedPage.title}
                          {selectedVersion && (
                            <Badge className="ml-3 bg-purple-100 text-purple-800 border-0">
                              Version {selectedVersion.version_number}
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => setIsAnnotating(!isAnnotating)}
                            variant={isAnnotating ? "default" : "outline"}
                            size="sm"
                            className={isAnnotating ? "bg-cyan-500" : ""}
                          >
                            <MapPin className="w-4 h-4 mr-2" />
                            {isAnnotating ? "Annotating..." : "Add Feedback"}
                          </Button>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Preview
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="relative">
                        <img
                          ref={imageRef}
                          src={selectedPage.preview_image_url}
                          alt={selectedPage.title}
                          className="w-full cursor-crosshair"
                          onClick={handleImageClick}
                        />
                        
                        {/* Existing Annotations */}
                        <AnimatePresence>
                          {annotations.map((annotation, index) => (
                            <motion.div
                              key={annotation.id}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              className="absolute"
                              style={{
                                left: `${annotation.position_x}%`,
                                top: `${annotation.position_y}%`,
                                transform: 'translate(-50%, -50%)'
                              }}
                            >
                              <div className="relative group">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shadow-lg ${
                                  annotation.status === 'resolved' ? 'bg-green-500' : 'bg-red-500'
                                }`}>
                                  {index + 1}
                                </div>
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-white rounded-lg shadow-xl p-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge className={annotation.status === 'resolved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                      {annotation.status}
                                    </Badge>
                                    <span className="text-xs text-slate-500">
                                      {format(new Date(annotation.created_date), "MMM d, h:mm a")}
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-slate-900 mb-1">
                                    {annotation.author_name}
                                  </p>
                                  <p className="text-sm text-slate-600">
                                    {annotation.comment}
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>

                        {/* New Annotation */}
                        {newAnnotation && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute"
                            style={{
                              left: `${newAnnotation.x}%`,
                              top: `${newAnnotation.y}%`,
                              transform: 'translate(-50%, -50%)'
                            }}
                          >
                            <div className="w-64 bg-white rounded-lg shadow-2xl p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-bold text-sm">Add Feedback</h4>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => {
                                    setNewAnnotation(null);
                                    setAnnotationText("");
                                  }}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              <Textarea
                                placeholder="What needs to change here?"
                                value={annotationText}
                                onChange={(e) => setAnnotationText(e.target.value)}
                                className="mb-3 h-20"
                                autoFocus
                              />
                              <Button
                                onClick={handleSubmitAnnotation}
                                disabled={!annotationText.trim()}
                                className="w-full bg-cyan-500 hover:bg-cyan-600"
                                size="sm"
                              >
                                <Send className="w-4 h-4 mr-2" />
                                Submit
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Annotations List & Actions */}
                <div className="space-y-6">
                  {/* Approval Actions */}
                  {selectedPage.feedback_status === 'review_open' && (
                    <Card className="border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="text-lg">Review Actions</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button
                          onClick={handleApproveVersion}
                          className="w-full bg-green-600 hover:bg-green-700 text-lg py-6"
                        >
                          <ThumbsUp className="w-5 h-5 mr-2" />
                          Approve Design
                        </Button>
                        <Button
                          onClick={() => {
                            const feedback = prompt("What changes would you like?");
                            if (feedback) handleRejectVersion(feedback);
                          }}
                          variant="outline"
                          className="w-full border-2 text-lg py-6"
                        >
                          <AlertCircle className="w-5 h-5 mr-2" />
                          Request Changes
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Annotations List */}
                  <Card className="border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Feedback ({annotations.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                      {annotations.length === 0 ? (
                        <div className="text-center py-8">
                          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                          <p className="text-slate-500">No feedback yet</p>
                          <p className="text-sm text-slate-400 mt-2">
                            Click "Add Feedback" to annotate the design
                          </p>
                        </div>
                      ) : (
                        annotations.map((annotation, index) => (
                          <motion.div
                            key={annotation.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`p-4 rounded-lg border-2 ${
                              annotation.status === 'resolved'
                                ? 'bg-green-50 border-green-200'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 ${
                                annotation.status === 'resolved' ? 'bg-green-500' : 'bg-red-500'
                              }`}>
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-bold text-sm">
                                    {annotation.author_name}
                                  </span>
                                  <Badge className={annotation.status === 'resolved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} size="sm">
                                    {annotation.status}
                                  </Badge>
                                </div>
                                <p className="text-sm text-slate-700 mb-2">
                                  {annotation.comment}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {format(new Date(annotation.created_date), "MMM d, h:mm a")}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* VERSION HISTORY TAB */}
            <TabsContent value="history" className="mt-6">
              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5" />
                    Version History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {versions.length === 0 ? (
                    <div className="text-center py-12">
                      <History className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">No versions yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {versions.map((version, index) => (
                        <motion.div
                          key={version.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`p-6 rounded-xl border-2 transition-all ${
                            version.status === 'approved'
                              ? 'bg-green-50 border-green-200'
                              : version.status === 'rejected'
                              ? 'bg-red-50 border-red-200'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-black text-slate-900">
                                  Version {version.version_number}
                                </h3>
                                <Badge className={
                                  version.status === 'approved'
                                    ? 'bg-green-500 text-white'
                                    : version.status === 'rejected'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-blue-500 text-white'
                                }>
                                  {version.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-slate-600">{version.description}</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedVersion(version)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-slate-500">Submitted by</p>
                              <p className="font-medium text-slate-900">{version.submitted_by}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Date</p>
                              <p className="font-medium text-slate-900">
                                {format(new Date(version.created_date), "MMM d, yyyy h:mm a")}
                              </p>
                            </div>
                            {version.reviewed_by && (
                              <>
                                <div>
                                  <p className="text-slate-500">Reviewed by</p>
                                  <p className="font-medium text-slate-900">{version.reviewed_by}</p>
                                </div>
                                {version.approved_date && (
                                  <div>
                                    <p className="text-slate-500">Approved on</p>
                                    <p className="font-medium text-slate-900">
                                      {format(new Date(version.approved_date), "MMM d, yyyy")}
                                    </p>
                                  </div>
                                )}
                              </>
                            )}
                          </div>

                          {version.feedback_summary && (
                            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                              <p className="text-sm font-medium text-amber-900 mb-1">Feedback:</p>
                              <p className="text-sm text-amber-800">{version.feedback_summary}</p>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}