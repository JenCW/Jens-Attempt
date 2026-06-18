import React, { useState, useEffect } from "react";
import { SocialPost, Report, Client } from "@/entities/all";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Type, Calendar, FileDown, Bot } from "lucide-react";
import { motion } from "framer-motion";

// You would create these components next
// import SocialCalendar from "../components/content/SocialCalendar";
import ContentCreator from "../components/content/ContentCreator";
// import ReportLibrary from "../components/content/ReportLibrary";

const PlaceholderComponent = ({ title }) => (
  <div className="w-full h-96 bg-slate-100 dark:bg-slate-800/50 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700">
    <div className="text-center">
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">{title}</h3>
      <p className="text-sm text-slate-500">This component will be built out soon.</p>
    </div>
  </div>
);


export default function ContentPage() {
  const [posts, setPosts] = useState([]);
  const [reports, setReports] = useState([]);
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const clients = await Client.list();
        if (clients.length > 0) {
          const currentClient = clients[0];
          setClient(currentClient);
          const [socialPosts, clientReports] = await Promise.all([
            SocialPost.filter({ client_id: currentClient.id }),
            Report.filter({ client_id: currentClient.id })
          ]);
          setPosts(socialPosts);
          setReports(clientReports);
        }
      } catch (error) {
        console.error("Error loading content data:", error);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Content & Social Hub</h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">Plan, create, and schedule your brand's narrative.</p>
        </motion.div>

        <Tabs defaultValue="creator" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800">
            <TabsTrigger value="calendar" className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Social Calendar</TabsTrigger>
            <TabsTrigger value="creator" className="flex items-center gap-2"><Bot className="w-4 h-4" /> AI Content Creator</TabsTrigger>
            <TabsTrigger value="drafts" className="flex items-center gap-2"><Type className="w-4 h-4" /> Drafts & Posts</TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2"><FileDown className="w-4 h-4" /> Report Library</TabsTrigger>
          </TabsList>
          
          <TabsContent value="calendar" className="mt-6">
             <PlaceholderComponent title="Social Calendar" />
          </TabsContent>
          <TabsContent value="creator" className="mt-6">
             <ContentCreator />
          </TabsContent>
          <TabsContent value="drafts" className="mt-6">
             <PlaceholderComponent title="Drafts & Posts" />
          </TabsContent>
          <TabsContent value="reports" className="mt-6">
             <PlaceholderComponent title="Report Library" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}