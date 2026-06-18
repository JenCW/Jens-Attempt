import React, { useState, useEffect } from "react";
import { SocialPost, Client } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Instagram, Facebook, Linkedin, Twitter, Edit, Trash2, Eye, CheckCircle, Clock, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from "date-fns";

export default function MonthlyContent() {
  const [client, setClient] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const clients = await Client.list();
      if (clients.length > 0) {
        const currentClient = clients[0];
        setClient(currentClient);
        
        const socialPosts = await SocialPost.filter({ client_id: currentClient.id }, "-scheduled_at");
        setPosts(socialPosts);
      }
    } catch (error) {
      console.error("Error loading content:", error);
    }
    setLoading(false);
  };

  // Get days in current month
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get posts for selected date
  const getPostsForDate = (date) => {
    return posts.filter(post => {
      if (!post.scheduled_at) return false;
      return isSameDay(parseISO(post.scheduled_at), date);
    });
  };

  const selectedPosts = getPostsForDate(selectedDate);

  const platformConfig = {
    instagram: { icon: Instagram, color: "from-pink-500 to-purple-600", bg: "bg-pink-50", text: "text-pink-700" },
    facebook: { icon: Facebook, color: "from-blue-500 to-blue-700", bg: "bg-blue-50", text: "text-blue-700" },
    linkedin: { icon: Linkedin, color: "from-blue-600 to-cyan-600", bg: "bg-blue-50", text: "text-blue-700" },
    twitter: { icon: Twitter, color: "from-blue-400 to-cyan-500", bg: "bg-cyan-50", text: "text-cyan-700" }
  };

  const statusConfig = {
    draft: { color: "bg-slate-100 text-slate-700", label: "Draft" },
    scheduled: { color: "bg-blue-100 text-blue-700", label: "Scheduled" },
    published: { color: "bg-green-100 text-green-700", label: "Published" }
  };

  const PostCard = ({ post }) => {
    const platform = platformConfig[post.platform];
    const PlatformIcon = platform.icon;
    const status = statusConfig[post.status];

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
      >
        <Card className="border-0 shadow-lg overflow-hidden">
          <div className={`h-2 bg-gradient-to-r ${platform.color}`} />
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${platform.color}`}>
                <PlatformIcon className="w-5 h-5 text-white" />
              </div>
              <Badge className={`${status.color} border-0`}>
                {status.label}
              </Badge>
            </div>

            {post.image_url && (
              <div className="mb-4 rounded-lg overflow-hidden">
                <img 
                  src={post.image_url} 
                  alt="Post preview"
                  className="w-full h-48 object-cover"
                />
              </div>
            )}

            <p className="text-sm text-slate-700 mb-4 line-clamp-3">
              {post.content}
            </p>

            <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
              <span className="flex items-center gap-1">
                <CalendarIcon className="w-3 h-3" />
                {format(parseISO(post.scheduled_at), "MMM d, h:mm a")}
              </span>
              <span className="capitalize">{post.platform}</span>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1">
                <Eye className="w-3 h-3 mr-1" />
                Preview
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                <Edit className="w-3 h-3 mr-1" />
                Edit
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
          <CalendarIcon className="w-8 h-8 text-cyan-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-pink-50/40 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden bg-gradient-to-br from-purple-900 via-pink-900 to-rose-900 rounded-3xl p-12 text-white shadow-2xl"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=1600&h=800&fit=crop')] opacity-10 bg-cover" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <CalendarIcon className="w-8 h-8" />
              <h1 className="text-4xl font-black">Content Calendar</h1>
            </div>
            <p className="text-xl text-pink-300 mb-6">
              {posts.length} posts scheduled across all platforms
            </p>
            <div className="flex gap-4">
              <Button className="bg-white text-purple-600 hover:bg-gray-100 font-bold">
                <Sparkles className="w-4 h-4 mr-2" />
                Generate New Content
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Platform Stats */}
        <div className="grid md:grid-cols-4 gap-4">
          {Object.entries(platformConfig).map(([platform, config]) => {
            const Icon = config.icon;
            const platformPosts = posts.filter(p => p.platform === platform);
            return (
              <motion.div
                key={platform}
                whileHover={{ scale: 1.05 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${config.color} w-fit mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-black text-slate-900 mb-1">
                      {platformPosts.length}
                    </p>
                    <p className="text-sm text-slate-600 capitalize">{platform} Posts</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-2xl font-black">
                  {format(currentMonth, "MMMM yyyy")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-xs font-bold text-slate-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-2">
                  {daysInMonth.map(day => {
                    const dayPosts = getPostsForDate(day);
                    const isSelected = isSameDay(day, selectedDate);
                    const isToday = isSameDay(day, new Date());

                    return (
                      <motion.button
                        key={day.toString()}
                        onClick={() => setSelectedDate(day)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`
                          relative aspect-square p-2 rounded-xl text-sm font-bold transition-all
                          ${isSelected ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg' : 
                            isToday ? 'bg-cyan-100 text-cyan-900' :
                            'bg-slate-50 text-slate-700 hover:bg-slate-100'}
                        `}
                      >
                        <div>{format(day, 'd')}</div>
                        {dayPosts.length > 0 && (
                          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
                            {dayPosts.slice(0, 3).map((post, i) => (
                              <div
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isSelected ? 'bg-white' : 'bg-purple-500'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-6 mt-6 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-cyan-500" />
                    <span className="text-slate-600">Today</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500" />
                    <span className="text-slate-600">Has posts</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Day Posts */}
          <div>
            <Card className="border-0 shadow-2xl sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg font-black">
                  {format(selectedDate, "EEEE, MMM d")}
                </CardTitle>
                <p className="text-sm text-slate-600">
                  {selectedPosts.length} post{selectedPosts.length !== 1 ? 's' : ''} scheduled
                </p>
              </CardHeader>
              <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                <AnimatePresence>
                  {selectedPosts.length > 0 ? (
                    selectedPosts.map((post) => (
                      <motion.div
                        key={post.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <PostCard post={post} />
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">No posts scheduled for this day</p>
                      <Button className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500">
                        <Sparkles className="w-4 h-4 mr-2" />
                        Create Post
                      </Button>
                    </div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </div>
  );
}