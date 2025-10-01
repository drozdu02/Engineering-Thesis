import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Image as ImageIcon, BarChart3, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import api from "@/app/api/lib/api";

interface UploadedImage {
  file: File;
  url: string;
  name: string;
  hash?: string;
}

interface AnalysisResult {
  prediction: 'spadek' | 'wzrost';
  confidence: number;
  performance_metrics?: {
    preprocessing_time?: number;
    prediction_time?: number;
    total_time?: number;
  };
  task_id?: string;
  metadata?: any;
}

interface TaskStatusResponse {
  status: 'PENDING' | 'STARTED' | 'SUCCESS' | 'FAILURE';
  result: AnalysisResult | null;
  task_id: string;
  error?: string;
}

interface FileUploadSectionProps {
  onImageUpload: (image: UploadedImage) => void;
  onAnalyze: (result: AnalysisResult) => void;
  uploadedImage?: UploadedImage | null;
  isAnalyzing: boolean;
  setIsAnalyzing: (state: boolean) => void;
}

class FrontendSecurityValidator {
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024;
  private static readonly ALLOWED_TYPES = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
    'image/bmp', 'image/webp'
  ];

  static validateFile(file: File): { isValid: boolean; error?: string } {
    if (file.size > this.MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: `The file is too large. The maximum size is ${this.MAX_FILE_SIZE / (1024 * 1024)}MB`
      };
    }

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      return {
        isValid: false,
        error: `The file type ${file.type}  is not supported. Please upload an image.`
      };
    }

    const suspiciousPatterns = ['.php', '.exe', '.bat', '.cmd', '.scr', '.js'];
    const fileName = file.name.toLowerCase();

    for (const pattern of suspiciousPatterns) {
      if (fileName.includes(pattern)) {
        return {
          isValid: false,
          error: 'The file name contains invalid extensions'
        };
      }
    }

    return { isValid: true };
  }
}

export default function FileUploadSection({
  onImageUpload,
  onAnalyze,
  uploadedImage,
  isAnalyzing,
  setIsAnalyzing,
}: FileUploadSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (uploadedImage) URL.revokeObjectURL(uploadedImage.url);
    };
  }, [uploadedImage]);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    setError(null);

    const validation = FrontendSecurityValidator.validateFile(file);
    if (!validation.isValid) {
      setError(validation.error || 'File validation error');
      return;
    }

    const url = URL.createObjectURL(file);
    onImageUpload({ file, url, name: file.name });
  };

  const analyzeImage = async () => {
    if (!uploadedImage || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);

    const maxRetries = 60;
    let retryCount = 0;

    try {


      const formData = new FormData();
      formData.append("image", uploadedImage.file);


      console.log('Sending analysis task...');

      const postRes = await api.post<{ task_id: string; message: string }>(
        "/api/forecast/cnn/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const taskId = postRes.data.task_id;
      if (!taskId) throw new Error("No task_id from the server.");

      console.log(`Zadanie wysłane, ID: ${taskId}`);

      await new Promise(r => setTimeout(r, 2000));

      const pollStatus = async (): Promise<void> => {
        try {
          if (retryCount >= maxRetries) {
            throw new Error("The waiting time for analysis has been exceeded. Please try again.");
          }

          retryCount++;
          console.log(`Checking status ${retryCount}/${maxRetries}...`);

          const statusRes = await api.get<TaskStatusResponse>(
            `/api/forecast/cnn/status/${taskId}/`
          );

          const { status: taskStatus, result, error: taskError } = statusRes.data;

          console.log(`Task status: ${taskStatus}`, result);

          if (taskStatus === "SUCCESS" && result) {
            console.log('Analysis completed successfully:', result);
            onAnalyze(result);
            setIsAnalyzing(false);
          } else if (taskStatus === "PENDING" || taskStatus === "STARTED") {
            await new Promise(r => setTimeout(r, 2000));
            return pollStatus();
          } else if (taskStatus === "FAILURE") {
            const errorMsg = taskError || "The analysis failed on the server.";
            console.error("The task failed:", errorMsg);
            throw new Error(errorMsg);
          } else {
            console.error("Unknown task status:", taskStatus);
            throw new Error(`Unknown task status: ${taskStatus}`);
          }
        } catch (err) {
          console.error("Error while checking status:", err);
          setIsAnalyzing(false);
          throw err;
        }
      };

      await pollStatus();

    } catch (error: any) {
      console.error("Analysis error:", error);
      setError(error.message || "An error occurred during analysis");
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="bg-white border-gray-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-gray-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Upload className="w-4 h-4 text-white" />
          </div>
          Screenshot import
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ${
            dragActive ? "border-amber-500 bg-amber-50" : "border-gray-300 hover:border-gray-400"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
          />
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <ImageIcon className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Send a screenshot of the chart
            </h3>
            <p className="text-gray-500 mb-4">Drag and drop or click to select a file</p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              Select file
            </Button>
            <p className="text-xs text-gray-400 mt-3">
              Supported formats: PNG, JPG, JPEG (max 10MB)
            </p>
          </div>
        </div>

        {uploadedImage && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="relative">
              <img
                src={uploadedImage.url}
                alt="Uploaded chart"
                className="w-full max-h-64 object-contain rounded-lg border border-gray-200"
              />
              <div className="absolute top-2 left-2 bg-white/80 rounded-lg px-2 py-1">
                <p className="text-xs text-gray-800">{uploadedImage.name}</p>
              </div>
            </div>
            <Button
              onClick={analyzeImage}
              disabled={isAnalyzing}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Run CNN analysis
                </>
              )}
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}