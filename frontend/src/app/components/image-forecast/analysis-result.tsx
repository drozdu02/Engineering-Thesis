import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
} from "lucide-react";
import { motion } from "framer-motion";

interface AnalysisResult {
  prediction: 'spadek' | 'wzrost';
  confidence: number;
  performance_metrics?: {
    preprocessing_time?: number;
    prediction_time?: number;
    total_time?: number;
  };
  task_id?: string;
}

interface AnalysisResultsProps {
  results: AnalysisResult;
}

export default function AnalysisResults({ results }: AnalysisResultsProps) {
  const getTrendIcon = (prediction: string) => {
    switch (prediction) {
      case "wzrost":
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case "spadek":
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      default:
        return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTrendColor = (prediction: string) => {
    switch (prediction) {
      case "wzrost":
        return "bg-green-100 text-green-800 border-green-200";
      case "spadek":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getTrendLabel = (prediction: string) => {
    switch (prediction) {
      case "wzrost":
        return "Upward trend";
      case "spadek":
        return "Downward trend";
      default:
        return "Unknown trend";
    }
  };




  const getInterpretation = () => {

    if (results.prediction === "wzrost") {
      return "The model predicts price increases.";
    } else {
    return "The model predicts a price decline.";
    }
  };

  const getRiskWarning = () => {
    if (results.confidence < 0.6) {
      return "⚠️ Prediction certainty. Caution is advised when making investment decisions.";
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-gray-800 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            CNN Analysis Results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-6 bg-gray-50 rounded-xl"
          >
            <div className="mb-4">
              {getTrendIcon(results.prediction)}
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {getTrendLabel(results.prediction)}
            </h2>
            <Badge className={`${getTrendColor(results.prediction)} border text-base px-4 py-2`}>
              {results.prediction.charAt(0).toUpperCase() + results.prediction.slice(1)}
            </Badge>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-gray-700 font-semibold">Technical details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Raw Score:</span>
                  <span className="font-mono">{results.confidence.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Prediction:</span>
                  <span className="font-mono">"{results.prediction}"</span>
                </div>
                {results.task_id && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Task ID:</span>
                    <span className="font-mono text-xs">{results.task_id.slice(0, 8)}...</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {results.performance_metrics && (
            <div className="space-y-3">
              <h3 className="text-gray-700 font-semibold">Metryki wydajności</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {results.performance_metrics.preprocessing_time && (
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                    <p className="text-blue-700 text-xs uppercase tracking-wide">Preprocessing</p>
                    <p className="text-gray-800 font-semibold">
                      {results.performance_metrics.preprocessing_time.toFixed(2)}s
                    </p>
                  </div>
                )}
                {results.performance_metrics.prediction_time && (
                  <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                    <p className="text-green-700 text-xs uppercase tracking-wide">Predykcja</p>
                    <p className="text-gray-800 font-semibold">
                      {results.performance_metrics.prediction_time.toFixed(2)}s
                    </p>
                  </div>
                )}
                {results.performance_metrics.total_time && (
                  <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                    <p className="text-purple-700 text-xs uppercase tracking-wide">Całkowity czas</p>
                    <p className="text-gray-800 font-semibold">
                      {results.performance_metrics.total_time.toFixed(2)}s
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-white border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-gray-800 text-lg">
            Interpretation of results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            {getInterpretation()}
          </p>

          {getRiskWarning() && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-amber-800 text-sm">
                {getRiskWarning()}
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm">
              <strong>Attention:</strong> These results come from a machine learning model and are for informational purposes only.
              They do not constitute investment advice. Always conduct your own analysis before making investment decisions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}