"use client";

import { useState } from "react";
import { Upload, CheckCircle, AlertCircle } from "lucide-react";

export default function VideoAdminPage() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Tips",
    date: new Date().toISOString().split("T")[0],
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!videoFile) {
      setError("Please select a video file");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess(false);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("video", videoFile);
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("date", formData.date);

      const response = await fetch("/api/admin/upload-video", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      setSuccess(true);
      setFormData({
        title: "",
        description: "",
        category: "Tips",
        date: new Date().toISOString().split("T")[0],
      });
      setVideoFile(null);

      // Clear file input
      const fileInput = document.getElementById("video-file") as HTMLInputElement;
      if (fileInput) fileInput.value = "";

    } catch (err) {
      setError("Failed to upload video. Please try again.");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-8">
          <h1 className="text-3xl font-bold text-white mb-2">Upload Daily Video</h1>
          <p className="text-zinc-400 mb-8">Add a new video to your website - no coding required!</p>

          {success && (
            <div className="mb-6 p-4 bg-green-950/50 border border-green-700 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <p className="text-green-200">Video uploaded successfully! It's now live on your website.</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-950/50 border border-red-700 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-200">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Video File Upload */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Video File *
              </label>
              <div className="relative">
                <input
                  id="video-file"
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  required
                  className="w-full bg-zinc-800 border border-zinc-600 text-white px-4 py-3 rounded focus:outline-none focus:border-primary file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-black hover:file:bg-primary/90"
                />
              </div>
              {videoFile && (
                <p className="text-xs text-zinc-500 mt-2">Selected: {videoFile.name}</p>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Video Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                placeholder="e.g., 5 VA Loan Tips Every Veteran Should Know"
                className="w-full bg-zinc-800 border border-zinc-600 text-white px-4 py-3 rounded focus:outline-none focus:border-primary placeholder-zinc-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                placeholder="Brief description of what you talk about in this video..."
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-600 text-white px-4 py-3 rounded focus:outline-none focus:border-primary placeholder-zinc-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-600 text-white px-4 py-3 rounded focus:outline-none focus:border-primary"
              >
                <option value="Tips">Tips</option>
                <option value="VA Loans">VA Loans</option>
                <option value="First-Time Buyers">First-Time Buyers</option>
                <option value="Refinance">Refinance</option>
                <option value="Investment">Investment</option>
                <option value="Market Update">Market Update</option>
                <option value="Introduction">Introduction</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-600 text-white px-4 py-3 rounded focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-zinc-500 mt-1">Automatically set to today</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-primary hover:bg-primary/90 disabled:bg-zinc-700 disabled:cursor-not-allowed text-black font-semibold py-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Upload Video
                </>
              )}
            </button>
          </form>

          <div className="mt-8 p-4 bg-zinc-800/50 border border-zinc-700 rounded-lg">
            <h3 className="text-sm font-semibold text-white mb-2">Quick Tips:</h3>
            <ul className="text-xs text-zinc-400 space-y-1">
              <li>• Keep videos under 5 minutes for best engagement</li>
              <li>• Use a clear, descriptive title</li>
              <li>• MP4 format works best for web</li>
              <li>• Videos appear on your /videos page immediately</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
