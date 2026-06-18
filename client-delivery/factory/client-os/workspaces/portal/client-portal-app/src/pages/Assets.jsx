import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FolderOpen } from "lucide-react";
import { motion } from "framer-motion";
import BrandAssetManager from "../components/assets/BrandAssetManager";

export default function AssetsPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-amber-500 to-yellow-600 rounded-xl shadow-lg">
              <FolderOpen className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-slate-900">Brand Assets</h1>
              <p className="text-slate-600">Access all your logos, images, and brand files</p>
            </div>
          </div>
        </motion.div>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <BrandAssetManager />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
