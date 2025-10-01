import { TrendingUp, Brain, BarChart, LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ForecastModel {
  id: string;
  name: string;
  icon: LucideIcon;
  description: string;
}

interface ForecastModelsProps {
  selectedModel: string;
  setSelectedModel: (modelId: string) => void;
}

const FORECAST_MODELS: ForecastModel[] = [
  { id: "linear_regression", name: "Linear Regression", icon: TrendingUp, description: "Simple trend-based prediction." },
  { id: "arima", name: "ARIMA", icon: TrendingUp, description: "Simple trend-based prediction." },
  { id: "sarima", name: "SARIMA", icon: TrendingUp, description: "Seasonal ARIMA model." },
  { id: "bi_lstm", name: "BiLSTM", icon: Brain, description: "Deep learning model." },
  { id: "bi_gru", name: "BiGRU", icon: Brain, description: "Deep learning model." },
];
export default function ForecastModels({ selectedModel, setSelectedModel }: ForecastModelsProps) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {FORECAST_MODELS.map((model, index) => (
        <motion.div key={model.id} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
          <Card
            className={`cursor-pointer transition-all duration-200 ${
              selectedModel === model.id ? "ring-2 ring-blue-500 bg-blue-50" : "hover:shadow-lg bg-white/80 backdrop-blur-sm"
            }`}
            onClick={() => setSelectedModel(model.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <model.icon className={`w-5 h-5 ${selectedModel === model.id ? "text-blue-600" : "text-slate-600"}`} />
                <h3 className={`font-semibold ${selectedModel === model.id ? "text-blue-900" : "text-slate-900"}`}>{model.name}</h3>
              </div>
              <p className="text-sm text-slate-600">{model.description}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}