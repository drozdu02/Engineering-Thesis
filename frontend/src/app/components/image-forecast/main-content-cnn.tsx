'use client';
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

import FileUploadSection from "./file-upload-section";
import InstructionsPanel from "./instruction-panel";
import AnalysisResults from "./analysis-result";
import ImageAnalysisHeader from "./image-analysis-header";

import { UploadedImage, AnalysisResult } from "@/app/api/lib/types";

export default function MainContentCNN() {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);

  const handleImageUpload = (imageData: UploadedImage) => {
    setUploadedImage(imageData);
    setAnalysisResults(null);
  };

  const handleAnalyze = (analysisData: AnalysisResult) => {
    setAnalysisResults(analysisData);
  };

return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <ImageAnalysisHeader />
          <Button
            variant="outline"
            onClick={() => setShowInstructions(!showInstructions)}
            className=" bg-blue-600 hover:bg-blue-700 text-white self-start md:self-auto"
          >
            {showInstructions ? 'Hide instruction' : 'Show instruction'}
          </Button>
        </div>

        <div className="space-y-8">
          {showInstructions && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
              <InstructionsPanel />
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <FileUploadSection
              onImageUpload={handleImageUpload}
              onAnalyze={handleAnalyze}
              uploadedImage={uploadedImage}
              isAnalyzing={isAnalyzing}
              setIsAnalyzing={setIsAnalyzing}
            />
          </motion.div>

          {analysisResults && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <AnalysisResults results={analysisResults} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
