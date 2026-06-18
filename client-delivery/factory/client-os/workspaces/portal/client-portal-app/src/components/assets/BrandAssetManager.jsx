import React, { useState, useEffect, useCallback, useRef } from "react";
import { BrandAsset, Client } from "@/entities/all";
import { UploadFile } from "@/integrations/Core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  UploadCloud, 
  FileText, 
  Trash2, 
  Download, 
  Loader2, 
  Folder,
  FileImage,
  FileVideo,
  FileArchive
} from "lucide-react";

const fileTypeIcons = {
  'application/pdf': FileText,
  'image/jpeg': FileImage,
  'image/png': FileImage,
  'image/gif': FileImage,
  'video/mp4': FileVideo,
  'application/zip': FileArchive,
  default: Folder,
};

const getFileIcon = (fileType) => {
  if (!fileType) return fileTypeIcons.default;
  for (const key in fileTypeIcons) {
    if (fileType.startsWith(key.split('/')[0])) {
      return fileTypeIcons[key] || fileTypeIcons.default;
    }
  }
  return fileTypeIcons.default;
};


export default function BrandAssetManager() {
  const [assets, setAssets] = useState([]);
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const fetchAssets = async (clientId) => {
    setLoading(true);
    const clientAssets = await BrandAsset.filter({ client_id: clientId }, '-created_date');
    setAssets(clientAssets);
    setLoading(false);
  };

  useEffect(() => {
    const init = async () => {
      const clients = await Client.list();
      if (clients.length > 0) {
        setClient(clients[0]);
        fetchAssets(clients[0].id);
      } else {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleFiles = useCallback(async (files) => {
    if (!client || !files || files.length === 0) return;

    const acceptedFiles = Array.from(files);
    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        try {
            const { file_url } = await UploadFile({ file });
            await BrandAsset.create({
                client_id: client.id,
                name: file.name,
                file_url: file_url,
                file_type: file.type,
                asset_type: "document" // Default, can be expanded
            });
            setUploadProgress(((i + 1) / acceptedFiles.length) * 100);
        } catch (error) {
            console.error("Upload failed for file:", file.name, error);
        }
    }
    
    setUploading(false);
    fetchAssets(client.id);
  }, [client]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const onZoneClick = () => {
    fileInputRef.current.click();
  };

  const deleteAsset = async (assetId) => {
    await BrandAsset.delete(assetId);
    setAssets(assets.filter(asset => asset.id !== assetId));
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader>
        <CardTitle>File Library</CardTitle>
        <p className="text-sm text-slate-500">Upload and manage all your project files and assets here.</p>
      </CardHeader>
      <CardContent>
        {/* Dropzone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={onZoneClick}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-slate-400'
          }`}
        >
          <input 
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center">
            <UploadCloud className="w-12 h-12 text-slate-400 mb-4" />
            {isDragActive ? (
              <p className="font-semibold text-blue-600">Drop the files here...</p>
            ) : (
              <p className="text-slate-600">
                <span className="font-semibold text-blue-500">Click to upload</span> or drag and drop
              </p>
            )}
            <p className="text-xs text-slate-500 mt-2">Any file type, up to 50MB</p>
          </div>
        </div>
        
        {/* Upload Progress */}
        {uploading && (
            <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-slate-700">Uploading...</p>
                <Progress value={uploadProgress} className="w-full" />
            </div>
        )}

        {/* File List */}
        <div className="mt-6 space-y-3">
          <h3 className="text-lg font-semibold text-slate-800">Uploaded Files</h3>
          {loading && <Loader2 className="w-6 h-6 animate-spin text-slate-500" />}
          
          {!loading && assets.length === 0 && (
            <div className="text-center py-8 text-slate-500">No files uploaded yet.</div>
          )}

          {!loading && assets.map(asset => {
              const Icon = getFileIcon(asset.file_type);
              return (
                <div key={asset.id} className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                  <Icon className="w-6 h-6 text-slate-600 mr-4 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 truncate">{asset.name}</p>
                    <p className="text-xs text-slate-500">Uploaded on {new Date(asset.created_date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <a href={asset.file_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </Button>
                    </a>
                    <Button variant="ghost" size="icon" className="text-slate-500 hover:text-red-500 hover:bg-red-50" onClick={() => deleteAsset(asset.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
          })}
        </div>
      </CardContent>
    </Card>
  );
}