'use client';
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, LineChart, Sidebar } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import api from "@/app/api/lib/api";
import IndicatorSelector from "./indicator-selector";
import { IndicatorDataPoint, StockData } from "./indicator-selector";
import StockMetrics from "./stock-metrics";
import StockChart from "./stock-chart";
import { StockPriceDataPoint } from "./stock-chart";
type IndicatorId = string;

export default function MainContentAnalytics() {
  const [mounted, setMounted] = useState(false);
  const [stockSymbol, setStockSymbol] = useState("AAPL");
  const [selectedIndicators, setSelectedIndicators] = useState<IndicatorId[]>([]);
  const [timeframe, setTimeframe] = useState("1M");
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [priceData, setPriceData] = useState<StockPriceDataPoint[]>([]);
  const [indicatorData, setIndicatorData] = useState<Record<IndicatorId, IndicatorDataPoint[]>>({} as Record<IndicatorId, IndicatorDataPoint[]>);
  const [loading, setLoading] = useState<Record<IndicatorId, boolean>>({} as Record<IndicatorId, boolean>);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      );
    }

  const timeframes = [
    { value: "1D", label: "1 Day" },
    { value: "1W", label: "1 Week" },
    { value: "1M", label: "1 Month" },
    { value: "3M", label: "3 Months" },
    { value: "6M", label: "6 Months" },
    { value: "1Y", label: "1 Year" }
  ];

  const fetchStockPrices = async (ticker: string) => {
    try {
      const postRes = await api.post(`/api/forecast/indicators/data/${ticker}/`);
      const task_id = postRes.data.task_id;
      if (!task_id) throw new Error("No task id returned from POST");

      await new Promise(r => setTimeout(r, 1000));

      const getRes = await api.get(`/api/forecast/indicators/status/${task_id}/`);
      const status = getRes.data.status;

      if (status === "SUCCESS") {
        const result: StockPriceDataPoint[] = getRes.data.result.map((d: any) => ({
          date: d.date,
          close: d.price,
        }));
        setPriceData(result);
      } else if (status === "FAILURE") {
        setError("Failed to fetch stock prices");
      } else {
        setError(`Task not ready: ${status}`);
      }
    } catch (err: any) {
      setError(`Error fetching stock prices: ${err.message}`);
    }
  };

  const fetchIndicator = async (ticker: string, indicator: IndicatorId) => {
    try {
      setLoading(prev => ({ ...prev, [indicator]: true }));
      setError(null);

      const postRes = await api.post(`/api/forecast/indicators/${ticker}/${indicator}/`);
      const taskId = postRes.data.task_id;

      if (!taskId) throw new Error("No task_id returned from POST");

      await new Promise(r => setTimeout(r, 1000));
      const getRes = await api.get(`/api/forecast/indicators/status/${taskId}/`);
      const status = getRes.data.status;

      if (status === "SUCCESS") {
        const result: IndicatorDataPoint[] = getRes.data.result;
        setIndicatorData(prev => ({ ...prev, [indicator]: result }));
      } else if (status === "FAILURE") {
        setError(`${indicator} calculation failed: ${getRes.data.error || "Unknown error"}`);
      } else {
        setError(`${indicator} status not ready: ${status}`);
      }
    } catch (err: any) {
      setError(`Failed to fetch ${indicator}: ${err.response?.data ? JSON.stringify(err.response.data) : err.message}`);
    } finally {
      setLoading(prev => ({ ...prev, [indicator]: false }));
    }
  };

  const handleIndicatorToggle = (indicator: IndicatorId) => {
    setSelectedIndicators(prev => {
      const newSelection = prev.includes(indicator)
        ? prev.filter(i => i !== indicator)
        : [...prev, indicator];

      if (!prev.includes(indicator) && stockSymbol) {
        fetchIndicator(stockSymbol.toUpperCase(), indicator);
      }

      return newSelection;
    });
  };

const handleStockSubmit = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!stockSymbol.trim()) return;

    setIndicatorData({});
    setLoading({});
    setError(null);

    setStockData({
      symbol: stockSymbol.toUpperCase(),
      company_name: `${stockSymbol.toUpperCase()} Corporation`,
      current_price: 185.25,
      price_change: 2.34,
      price_change_percent: 1.28,
      market_cap: "$2.89T",
      volume: 48523000,
    });

    fetchStockPrices(stockSymbol.toUpperCase());

    selectedIndicators.forEach(indicator => fetchIndicator(stockSymbol.toUpperCase(), indicator));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-left mb-6">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r text-black bg-clip-text  mb-3">
            Stock Technical Indicators
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl">
            Analyze stocks with professional technical indicators powered by real-time data
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-700">{error}</AlertDescription>
          </Alert>
        )}

        {/* Controls */}
        <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="grid lg:grid-cols-4 gap-4">
              <div className="lg:col-span-1 flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="stock">Stock Symbol</Label>
                  <Input
                    id="stock"
                    value={stockSymbol}
                    onChange={(e) => setStockSymbol(e.target.value.toUpperCase())}
                    placeholder="AAPL"
                    className="font-mono"
                    onKeyDown={(e) => e.key === "Enter" && handleStockSubmit(e)}
                  />
                </div>
                <div className="pt-6">
                  <Button onClick={handleStockSubmit} disabled={Object.values(loading).some(Boolean)}>
                    {Object.values(loading).some(Boolean)
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Search className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="timeframe">Timeframe</Label>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {timeframes.map(tf => <SelectItem key={tf.value} value={tf.value}>{tf.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="lg:col-span-2">
                <IndicatorSelector
                  selectedIndicators={selectedIndicators}
                  onIndicatorToggle={handleIndicatorToggle}
                  loading={loading}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <StockMetrics stockData={stockData} />

        {/* Loading */}
        {Object.values(loading).some(Boolean) && (
          <Card className="border-0 shadow-lg bg-blue-50">
            <CardContent className="p-6 flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <div>
                <p className="font-semibold text-blue-900">Processing Indicators</p>
                <p className="text-sm text-blue-700">
                  Loading: {Object.entries(loading).filter(([_, l]) => l).map(([i]) => i).join(", ")}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Charts */}
        {selectedIndicators.length > 0 && priceData.length > 0 && Object.keys(indicatorData).length > 0 && (
          <Tabs defaultValue={selectedIndicators[0]} className="space-y-4">
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {selectedIndicators.map(indicator => (
                <TabsTrigger key={indicator} value={indicator} className="flex items-center gap-2">
                  <LineChart className="w-4 h-4" />{indicator}
                </TabsTrigger>
              ))}
            </TabsList>

            {selectedIndicators.map(indicator => (
              <TabsContent key={indicator} value={indicator}>
                <StockChart
                  indicatorData={indicatorData[indicator] || []}
                  priceData={priceData}
                  indicatorName={indicator}
                  symbol={stockData?.symbol || stockSymbol}
                />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </div>
  );
}
