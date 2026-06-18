import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  DollarSign, 
  Users, 
  TrendingUp,
  Target
} from "lucide-react";
import { motion } from "framer-motion";
import LeadGenerationTools from "../components/marketing/LeadGenerationTools";

const PlaceholderComponent = ({ title, icon: Icon }) => (
  <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60 h-full">
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-lg">
        <Icon className="w-5 h-5 text-slate-500" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="w-full h-48 bg-slate-100 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-300">
        <p className="text-sm text-slate-500">Coming Soon</p>
      </div>
    </CardContent>
  </Card>
);

export default function SalesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-slate-900">Sales & Lead Generation</h1>
              <p className="text-slate-600">Your hub for attracting and converting new customers.</p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-8">
          <LeadGenerationTools />
          
          <div className="grid lg:grid-cols-2 gap-8">
            <PlaceholderComponent title="SEO & Keyword Performance" icon={TrendingUp} />
            <PlaceholderComponent title="Sales Pipeline" icon={Users} />
          </div>
        </div>
      </div>
    </div>
  );
}