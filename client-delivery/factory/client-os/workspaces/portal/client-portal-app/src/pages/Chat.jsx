import React, { useState, useEffect, useRef } from "react";
import { Message, Client, User } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Send, 
  Paperclip, 
  User as UserIcon, 
  Users,
  Clock,
  CheckCircle2,
  MessageCircle,
  Hash,
  AtSign,
  CheckCheck,
  Calendar,
  ListTodo,
  Reply,
  Loader2,
  Bell,
  BellOff
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [client, setClient] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [selectedThread, setSelectedThread] = useState(null);
  const [selectedDeliverable, setSelectedDeliverable] = useState("all");
  const [isTyping, setIsTyping] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskDetails, setTaskDetails] = useState({ assigned_to: "", due_date: "" });
  const [replyingTo, setReplyingTo] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Deliverable options for filtering
  const deliverables = [
    { id: "all", name: "All Conversations" },
    { id: "website", name: "Website" },
    { id: "brand_kit", name: "Brand Kit" },
    { id: "content", name: "Content" },
    { id: "automations", name: "Marketing Automations" },
    { id: "general", name: "General" }
  ];

  useEffect(() => {
    loadChatData();
    
    // Poll for new messages every 3 seconds
    const interval = setInterval(() => {
      loadChatData(true);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChatData = async (silent = false) => {
    if (!silent) setLoading(true);
    
    try {
      const [user, clients] = await Promise.all([
        User.me(),
        Client.list()
      ]);
      
      setCurrentUser(user);
      const clientData = clients[0];
      setClient(clientData);

      if (clientData) {
        const chatMessages = await Message.filter({ client_id: clientData.id }, "-created_date");
        setMessages(chatMessages.reverse());
        
        // Mark messages as read
        const unreadMessages = chatMessages.filter(m => 
          !m.read_by?.includes(user.email) && m.sender_email !== user.email
        );
        
        for (const msg of unreadMessages) {
          await Message.update(msg.id, {
            read_by: [...(msg.read_by || []), user.email]
          });
        }
      }
    } catch (error) {
      console.error("Error loading chat:", error);
    }
    
    if (!silent) setLoading(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleTyping = () => {
    setIsTyping(true);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 2000);
  };

  const handleMentionTrigger = (text) => {
    const lastAtIndex = text.lastIndexOf('@');
    if (lastAtIndex !== -1 && lastAtIndex === text.length - 1) {
      setShowMentions(true);
      setMentionSearch("");
    } else if (lastAtIndex !== -1) {
      const searchTerm = text.slice(lastAtIndex + 1);
      if (!searchTerm.includes(' ')) {
        setShowMentions(true);
        setMentionSearch(searchTerm);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (email, name) => {
    const lastAtIndex = newMessage.lastIndexOf('@');
    const beforeMention = newMessage.slice(0, lastAtIndex);
    setNewMessage(`${beforeMention}@${name} `);
    setShowMentions(false);
  };

  const extractMentions = (text) => {
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    return mentions;
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !client || !currentUser) return;

    setSending(true);
    try {
      const mentions = extractMentions(newMessage);
      
      const messageData = {
        client_id: client.id,
        sender_type: currentUser.role === 'admin' ? "team" : "client",
        sender_name: currentUser.full_name,
        sender_email: currentUser.email,
        content: newMessage,
        is_read: false,
        read_by: [currentUser.email],
        mentions: mentions,
        deliverable_id: selectedDeliverable !== "all" ? selectedDeliverable : null,
        deliverable_name: deliverables.find(d => d.id === selectedDeliverable)?.name
      };

      if (replyingTo) {
        messageData.thread_id = replyingTo.thread_id || replyingTo.id;
      }

      if (showTaskForm) {
        messageData.is_task = true;
        messageData.task_status = "pending";
        messageData.task_assigned_to = taskDetails.assigned_to;
        messageData.task_due_date = taskDetails.due_date;
      }

      const message = await Message.create(messageData);

      setMessages(prev => [...prev, message]);
      setNewMessage("");
      setReplyingTo(null);
      setShowTaskForm(false);
      setTaskDetails({ assigned_to: "", due_date: "" });
    } catch (error) {
      console.error("Error sending message:", error);
    }
    setSending(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const updateTaskStatus = async (messageId, newStatus) => {
    await Message.update(messageId, { task_status: newStatus });
    loadChatData(true);
  };

  // Filter messages
  const filteredMessages = messages.filter(msg => {
    if (selectedDeliverable === "all") return !msg.thread_id;
    return msg.deliverable_id === selectedDeliverable && !msg.thread_id;
  });

  // Get thread messages
  const getThreadMessages = (parentId) => {
    return messages.filter(msg => msg.thread_id === parentId);
  };

  const MessageBubble = ({ message, isThread = false }) => {
    const isOwnMessage = message.sender_email === currentUser?.email;
    const threadMessages = getThreadMessages(message.id);
    const hasThread = threadMessages.length > 0;
    const isRead = message.read_by?.length > 1;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex ${isOwnMessage ? "justify-end" : "justify-start"} ${isThread ? "ml-12 mt-2" : ""}`}
      >
        <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? "flex flex-col items-end" : ""}`}>
          {/* Message Header */}
          {!isThread && (
            <div className="flex items-center gap-2 mb-1 px-1">
              <Avatar className="h-6 w-6">
                <AvatarFallback className={isOwnMessage ? "bg-blue-500 text-white" : "bg-gray-300"}>
                  {message.sender_name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium text-gray-700">{message.sender_name}</span>
              {message.deliverable_name && (
                <Badge variant="outline" className="text-xs">
                  <Hash className="w-3 h-3 mr-1" />
                  {message.deliverable_name}
                </Badge>
              )}
            </div>
          )}

          {/* Message Content */}
          <div className={`rounded-2xl px-4 py-3 ${
            message.is_task 
              ? "bg-amber-50 border-2 border-amber-200" 
              : isOwnMessage 
                ? "bg-blue-500 text-white" 
                : "bg-gray-100 text-gray-900"
          }`}>
            {message.is_task && (
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-amber-300">
                <ListTodo className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-amber-800">TASK ASSIGNED</span>
              </div>
            )}
            
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            
            {message.is_task && (
              <div className="mt-3 pt-3 border-t border-amber-300 space-y-2">
                <div className="flex items-center gap-2 text-xs text-amber-800">
                  <UserIcon className="w-3 h-3" />
                  <span>Assigned to: {message.task_assigned_to}</span>
                </div>
                {message.task_due_date && (
                  <div className="flex items-center gap-2 text-xs text-amber-800">
                    <Calendar className="w-3 h-3" />
                    <span>Due: {format(new Date(message.task_due_date), "MMM d, yyyy")}</span>
                  </div>
                )}
                <Select
                  value={message.task_status}
                  onValueChange={(value) => updateTaskStatus(message.id, value)}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Message Footer */}
          <div className="flex items-center justify-between mt-1 px-1 text-xs text-gray-500">
            <span>{format(new Date(message.created_date), "MMM d, h:mm a")}</span>
            <div className="flex items-center gap-2">
              {!isThread && (
                <button
                  onClick={() => setReplyingTo(message)}
                  className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                >
                  <Reply className="w-3 h-3" />
                  <span>Reply</span>
                </button>
              )}
              {isOwnMessage && (
                isRead ? (
                  <CheckCheck className="w-4 h-4 text-blue-500" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-gray-400" />
                )
              )}
            </div>
          </div>

          {/* Thread Preview */}
          {hasThread && !isThread && (
            <button
              onClick={() => setSelectedThread(selectedThread === message.id ? null : message.id)}
              className="mt-2 text-xs text-blue-600 hover:underline flex items-center gap-1"
            >
              <MessageCircle className="w-3 h-3" />
              {threadMessages.length} {threadMessages.length === 1 ? 'reply' : 'replies'}
            </button>
          )}

          {/* Thread Messages */}
          {selectedThread === message.id && (
            <div className="mt-2 space-y-2 w-full">
              {threadMessages.map(threadMsg => (
                <MessageBubble key={threadMsg.id} message={threadMsg} isThread={true} />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-6"></div>
          <div className="bg-white rounded-lg p-6 space-y-4">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            <div className="h-4 bg-slate-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  const teamMembers = [
    { email: "team@brandedflow.com", name: "Team" },
    { email: client?.email, name: client?.contact_name || "Client" }
  ];

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="p-6 border-b border-slate-200/60 bg-white/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Team Chat</h1>
              <p className="text-slate-600 mt-1">Real-time collaboration with your team</p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={selectedDeliverable} onValueChange={setSelectedDeliverable}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {deliverables.map(d => (
                    <SelectItem key={d.id} value={d.id}>
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4" />
                        {d.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge className="bg-green-100 text-green-800 border-green-200">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Online
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-6">
        <Card className="flex-1 flex flex-col bg-white/90 backdrop-blur-sm border-slate-200/60 shadow-xl">
          <CardHeader className="border-b border-slate-200/60">
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageCircle className="w-5 h-5 text-blue-500" />
              Messages
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <AnimatePresence>
                {filteredMessages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
              </AnimatePresence>
              
              {filteredMessages.length === 0 && (
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No messages yet</h3>
                  <p className="text-slate-500">Start a conversation with your team</p>
                </div>
              )}
              
              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-sm text-slate-500"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Someone is typing...
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Banner */}
            {replyingTo && (
              <div className="px-6 py-3 bg-blue-50 border-t border-blue-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Reply className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-blue-900">
                      Replying to <strong>{replyingTo.sender_name}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => setReplyingTo(null)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Mention Suggestions */}
            {showMentions && (
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
                <div className="space-y-1">
                  {teamMembers
                    .filter(m => m.name.toLowerCase().includes(mentionSearch.toLowerCase()))
                    .map(member => (
                      <button
                        key={member.email}
                        onClick={() => insertMention(member.email, member.name)}
                        className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 transition-colors flex items-center gap-2"
                      >
                        <AtSign className="w-4 h-4 text-gray-500" />
                        <span className="font-medium">{member.name}</span>
                        <span className="text-xs text-gray-500">{member.email}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div className="border-t border-slate-200/60 p-6">
              {showTaskForm && (
                <div className="mb-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="flex items-center gap-2 mb-3">
                    <ListTodo className="w-5 h-5 text-amber-600" />
                    <span className="font-semibold text-amber-900">Create Task</span>
                  </div>
                  <div className="space-y-2">
                    <Input
                      placeholder="Assign to email..."
                      value={taskDetails.assigned_to}
                      onChange={(e) => setTaskDetails({...taskDetails, assigned_to: e.target.value})}
                      className="bg-white"
                    />
                    <Input
                      type="date"
                      value={taskDetails.due_date}
                      onChange={(e) => setTaskDetails({...taskDetails, due_date: e.target.value})}
                      className="bg-white"
                    />
                  </div>
                </div>
              )}
              
              <div className="flex gap-3">
                <div className="flex-1">
                  <Textarea
                    ref={textareaRef}
                    placeholder="Type your message... Use @ to mention someone"
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      handleTyping();
                      handleMentionTrigger(e.target.value);
                    }}
                    onKeyPress={handleKeyPress}
                    className="resize-none min-h-[60px] border-slate-200 focus:border-blue-300"
                    disabled={sending}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-[60px] w-12 border-slate-200 hover:bg-slate-50"
                    title="Attach file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowTaskForm(!showTaskForm)}
                    className={`h-[60px] w-12 ${showTaskForm ? 'bg-amber-100 border-amber-300' : 'border-slate-200 hover:bg-slate-50'}`}
                    title="Create task"
                  >
                    <ListTodo className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="h-[60px] w-12 bg-blue-500 hover:bg-blue-600"
                    title="Send message"
                  >
                    {sending ? (
                      <Clock className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Press Enter to send, Shift+Enter for new line • Use @ to mention team members
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}