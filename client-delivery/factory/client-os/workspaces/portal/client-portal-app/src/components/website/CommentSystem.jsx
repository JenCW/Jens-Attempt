
import React, { useState } from "react";
import { WebsiteComment } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MessageSquare,
  Send,
  AlertCircle,
  Clock,
  CheckCircle2,
  Flag,
  ThumbsUp,
  RotateCcw
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const statusConfig = {
  open: { text: "Open", color: "bg-red-100 text-red-800", icon: AlertCircle, iconColor: "text-red-600" },
  in_progress: { text: "In Progress", color: "bg-blue-100 text-blue-800", icon: Clock, iconColor: "text-blue-600" },
  resolved: { text: "Resolved", color: "bg-slate-100 text-slate-800", icon: CheckCircle2, iconColor: "text-slate-600" },
  approved: { text: "Approved", color: "bg-green-100 text-green-800", icon: ThumbsUp, iconColor: "text-green-600" },
  needs_revision: { text: "Revision Needed", color: "bg-yellow-100 text-yellow-800", icon: RotateCcw, iconColor: "text-yellow-600" }
};

const priorityColors = {
  low: "bg-gray-100 text-gray-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800"
};

export default function CommentSystem({ comments, clientId, onCommentAdded }) {
  const [newComment, setNewComment] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("medium");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("all");

  const submitComment = async () => {
    if (!newComment.trim() || !clientId) return;

    setSending(true);
    try {
      await WebsiteComment.create({
        client_id: clientId,
        comment: newComment,
        priority: selectedPriority,
        status: "open",
        page_url: "homepage" // Default for now
      });

      setNewComment("");
      setSelectedPriority("medium");
      onCommentAdded();
    } catch (error) {
      console.error("Error submitting comment:", error);
    }
    setSending(false);
  };

  const updateCommentStatus = async (commentId, newStatus) => {
    try {
      await WebsiteComment.update(commentId, { status: newStatus });
      onCommentAdded(); // Reloads data
    } catch (error) {
      console.error("Error updating comment status:", error);
    }
  };

  const filteredComments = filter === "all" 
    ? comments 
    : comments.filter(comment => comment.status === filter);

  const statusCounts = {
    all: comments.length,
    open: comments.filter(c => c.status === "open").length,
    in_progress: comments.filter(c => c.status === "in_progress").length,
    resolved: comments.filter(c => c.status === "resolved").length,
    approved: comments.filter(c => c.status === "approved").length,
    needs_revision: comments.filter(c => c.status === "needs_revision").length,
  };

  return (
    <div className="space-y-6">
      {/* Comment Stats */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Card 
            key={status}
            className={`cursor-pointer transition-all ${
              filter === status 
                ? 'ring-2 ring-blue-500 bg-blue-50' 
                : 'bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg'
            }`}
            onClick={() => setFilter(status)}
          >
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-slate-900">{count}</div>
              <div className="text-sm text-slate-600 capitalize">
                {status === "all" ? "Total" : status.replace("_", " ")}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* New Comment Form */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-500" />
            Add New Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Share your thoughts, suggestions, or concerns about the website..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[100px]"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={submitComment}
              disabled={!newComment.trim() || sending}
              className="bg-blue-500 hover:bg-blue-600"
            >
              {sending ? (
                <Clock className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              {sending ? "Sending..." : "Submit Feedback"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comments List */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Feedback & Comments</span>
            <Badge variant="secondary">{filteredComments.length} comments</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <AnimatePresence>
              {filteredComments.map((comment) => {
                const config = statusConfig[comment.status] || statusConfig.open;
                const StatusIcon = config.icon;
                
                return (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${config.color}`}>
                          <StatusIcon className={`w-4 h-4 ${config.iconColor}`} />
                        </div>
                        <div>
                          <Badge className={`${config.color} border text-xs`}>
                            {config.text}
                          </Badge>
                          <Badge className={`${priorityColors[comment.priority]} ml-2 text-xs`}>
                            <Flag className="w-3 h-3 mr-1" />
                            {comment.priority}
                          </Badge>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500">
                        {format(new Date(comment.created_date), "MMM d, h:mm a")}
                      </span>
                    </div>
                    
                    <p className="text-slate-700 leading-relaxed mb-4">
                      {comment.comment}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-slate-500">
                        Page: {comment.page_url}
                      </div>
                      {(comment.status === 'open' || comment.status === 'in_progress' || comment.status === 'needs_revision') && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="text-yellow-600 border-yellow-300 hover:bg-yellow-50" onClick={() => updateCommentStatus(comment.id, 'needs_revision')}>
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Request Revision
                          </Button>
                          <Button size="sm" className="bg-green-500 hover:bg-green-600" onClick={() => updateCommentStatus(comment.id, 'approved')}>
                            <ThumbsUp className="w-4 h-4 mr-2" />
                            Approve
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            
            {filteredComments.length === 0 && (
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">
                  {filter === "all" ? "No comments yet" : `No ${filter.replace('_', ' ')} comments`}
                </p>
                {filter !== "all" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2"
                    onClick={() => setFilter("all")}
                  >
                    View All Comments
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
