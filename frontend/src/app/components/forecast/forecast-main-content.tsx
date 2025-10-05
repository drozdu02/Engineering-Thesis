import { TrendingUp, Brain, BarChart, LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import api from "@/app/api/lib/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Legend,
  Tooltip

} from "chart.js";
import zoomPlugin from "chartjs-plugin-zoom";
import ForecastMetrics from "./forecast-metrics";
import StockChart from "./stock-chart";
import ForecastMainContentHeader from "./forecast-main-content-header";
import ForecastModels from "./forecast-models";
import StockSelector from "./stock-selector";
import AccuracyItem from "./accuracy-item";
import ForecastChart from "./forecast-chart";
import ForecastSummaryMetrics from "./forecast-accuracy-summary-metrics";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, zoomPlugin)
interface ForecastAccuracy {
    MAE?: number;
    RMSE?: number;
    MAPE?: number;
    R2?: number;
}


interface ForecastModel {
    id: string;
    name: string;
    icon: LucideIcon;
    description: string;
}
interface ChartData{
    prices : {
        dates : string[];
        prices : number[];
    }
    forecast : number;
}

const FORECAST_MODELS: ForecastModel[] = [
    { id: "linear_regression", name: "Linear Regression", icon: TrendingUp, description: "Simple trend-based prediction." },
    { id: "arima", name: "ARIMA", icon: TrendingUp, description: "Simple trend-based prediction." },
    { id: "sarima", name: "SARIMA", icon: BarChart, description: "Seasonal trend-based prediction." },
    { id: "bi_lstm", name: "BiLSTM", icon: Brain, description: "Deep learning model." },
    { id: "bi_gru", name: "BiGRU", icon: Brain, description: "Deep learning model." },
];

const MODEL_ENDPOINTS: Record<string, { forecast: string; status: string }> = {
  linear_regression: {
    forecast: "/api/forecast/linear_regression/",
    status: "/api/forecast/linear_regression/status/",
  },
  arima: {
    forecast: "/api/forecast/arima/",
    status: "/api/forecast/arima/status/",
  },
  sarima: {
    forecast: "/api/forecast/sarima/",
    status: "/api/forecast/sarima/status/",
  },
  bi_lstm: {
    forecast: "/api/forecast/bilstm/",
    status: "/api/forecast/bilstm/status/",
  },
  bi_gru: {
    forecast: "/api/forecast/bigru/",
    status: "/api/forecast/bigru/status/",
  },
};

interface ForecastData {
    accuracy?: ForecastAccuracy;
    futurePrice?: number[];
    futureSignals?: { RSI: string; MACD: string; Bollinger_Bands: string; Trend: string } | null;
    extra?: Record<string, any> | null;
    chartData? : ChartData;
}

export default function MainContent() {
    const [selectedModel, setSelectedModel] = useState("linear_regression");
    const [stockSymbol, setStockSymbol] = useState("");
    const [isForecasting, setIsForecasting] = useState(false);
    const [message, setMessage] = useState("");
    const [forecastData, setForecastData] = useState<ForecastData>({});
    const [featureData, setFeatureData] = useState<string>("Close");


    const handleForecast = async () => {
        if (!stockSymbol.trim()) return alert("Please provide stock.");
        setIsForecasting(true);
        setMessage("");
        const endpoints = MODEL_ENDPOINTS[selectedModel];

        try {
            const dataFeature = featureData.toLowerCase();
            const res = await api.post(`${endpoints.forecast}${stockSymbol}/${dataFeature}/`);
            const taskId = res.data.task_id;

            const interval = setInterval(async () => {
                try {
                    const statusRes = await api.get(`${endpoints.status}${taskId}/`);
                    const status = statusRes.data.status;

                    if (status === "SUCCESS") {
                        const data = statusRes.data.result[0];
                        const normalizedData: ForecastData = {
                            accuracy: typeof data.accuracy === "number" ? { R2: data.accuracy } : data.accuracy,
                            futurePrice: Array.isArray(data.future_price) ? data.future_price : [data.future_price],
                            futureSignals: data.future_signals ?? null,
                            extra: data.extra ?? null,
                            chartData: data.chart_data,
                        };
                        setForecastData(normalizedData);
                        clearInterval(interval);
                        setIsForecasting(false);
                    } else if (status === "FAILURE") {
                        setMessage("Forecast failed.");
                        clearInterval(interval);
                        setIsForecasting(false);
                    }
                } catch {
                    setMessage("Error fetching task status.");
                    clearInterval(interval);
                    setIsForecasting(false);
                }
            }, 1000);
        } catch (err: any) {
            setMessage(err.response?.data ? JSON.stringify(err.response.data) : "Forecast failed");
            setIsForecasting(false);
        }
    };

    const selectedModelData = FORECAST_MODELS.find((m) => m.id === selectedModel);
    const Icon = selectedModelData?.icon;
    const ModelName = selectedModelData?.name;
    const ModelDescription = selectedModelData?.description;
    return (
        <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <div className="max-w-7xl mx-auto">
                <ForecastMainContentHeader/>
                <ForecastModels selectedModel={selectedModel} setSelectedModel={setSelectedModel} />
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-center gap-4 mb-8 p-4 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm">
                    <StockSelector stockSymbol={stockSymbol} setStockSymbol={setStockSymbol} featureData={featureData} setFeatureData={setFeatureData} />
                    <Button onClick={handleForecast} disabled={isForecasting} className="bg-blue-600 hover:bg-blue-700">
                        {isForecasting ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                {Icon && <Icon className="w-4 h-4 mr-2" />}
                                Generate forecast
                            </>
                        )}
                    </Button>
                </motion.div>

                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {Icon && <Icon className="w-5 h-5" />}
                                Forecast for {stockSymbol || "[stock ticker]"} - {ModelName}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ForecastChart chartData={forecastData.chartData} />
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
                    <StockChart stockSymbol={stockSymbol} Icon={Icon} />
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle>Forecast summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ForecastSummaryMetrics
                            futurePrice={forecastData.futurePrice}
                            accuracy={forecastData.accuracy}
                            futureSignals={forecastData.futureSignals}
                            />
                        </CardContent>
                    </Card>
                </motion.div>
                <br></br>
                <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                >
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle>Forecast summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="text-center">
                            <div className="text-2xl font-bold text-slate-400 mb-1">
                                {ModelName ?? "---"}
                            </div>
                            <div className="text-sm text-slate-600">Model description</div>
                            <div className="text-xs text-slate-500 mt-2">{ModelDescription}</div>
                            </div>

                            <div className="text-center">
                            <ul className="text-sm text-slate-600 mt-2 space-y-2 text-left">
                                <AccuracyItem
                                label="MAE"
                                value={forecastData.accuracy?.MAE}
                                tooltip="Mean absolute error – the lower it is, the better the model."
                                colorClass="text-green-400"
                                />
                                <AccuracyItem
                                label="RMSE"
                                value={forecastData.accuracy?.RMSE}
                                tooltip="Root mean square error. Lower value = better model."
                                colorClass="text-yellow-400"
                                />
                                <AccuracyItem
                                label="MAPE"
                                value={forecastData.accuracy?.MAPE}
                                tooltip="Mean percentage error. Lower % = better model."
                                colorClass="text-purple-400"
                                formatPercent
                                />
                            </ul>
                            <div className="text-sm text-slate-600 mt-1">Model accuracy</div>
                            </div>

                            <div className="text-center">
                            <ForecastMetrics futureSignals={forecastData.futureSignals} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
            </div>
        </div>
    );
}
