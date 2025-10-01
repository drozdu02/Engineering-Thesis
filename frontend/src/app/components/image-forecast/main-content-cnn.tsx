'use client';
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

import FileUploadSection from "./file-upload-section";
import InstructionsPanel from "./instruction-panel";
import AnalysisResults from "./analysis-result";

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
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">CNN Financial Predictor</h1>
            <p className="text-gray-500">Predictive analytics using advanced CNN model</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowInstructions(!showInstructions)}
            className="border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            {showInstructions ? 'Hide instruction' : 'Show instruction'}
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-8">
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
  );
}
