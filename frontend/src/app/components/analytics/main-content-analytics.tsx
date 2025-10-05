'use client';

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, LineChart, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import api from "@/app/api/lib/api";
import IndicatorSelector from "./indicator-selector";
import StockMetrics from "./stock-metrics";
import StockChart, { StockPriceDataPoint } from "./stock-chart";
import { StockData, IndicatorDataPoint, MarketStatusData } from "@/app/api/lib/types";

type IndicatorId = string;

export default function MainContentAnalytics() {
  const [mounted, setMounted] = useState(false);
  const [stockSymbol, setStockSymbol] = useState("AAPL");
  const [selectedIndicators, setSelectedIndicators] = useState<IndicatorId[]>([]);
  const [timeframe, setTimeframe] = useState("1M");
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [priceData, setPriceData] = useState<StockPriceDataPoint[]>([]);
  const [indicatorData, setIndicatorData] = useState<Record<IndicatorId, IndicatorDataPoint[]>>({});
  const [loading, setLoading] = useState<Record<IndicatorId, boolean>>({});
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
  ]; // to do

  const pollTaskStatus = async (url: string, maxRetries = 10, interval = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
      const res = await api.get(url);
      if (res.data.status === "SUCCESS" || res.data.status === "FAILURE") {
        return res.data;
      }
      await new Promise(r => setTimeout(r, interval));
    }
    throw new Error("Timeout waiting for task to complete");
  };

  const fetchStockPrices = async (ticker: string) => {
    try {
      setError(null);

      const postRes = await api.post(`/api/forecast/indicators/data/${ticker}/`);
      const task_id = postRes.data.task_id;
      if (!task_id) throw new Error("No task id returned from POST");

      const statusData = await pollTaskStatus(`/api/forecast/indicators/status/${task_id}/`);

      if (statusData.status === "SUCCESS" && Array.isArray(statusData.result)) {
        const result: StockPriceDataPoint[] = statusData.result.map((d: any) => ({
          date: d.date,
          close: Number(d.price),
        }));
        setPriceData(result);
      } else {
        throw new Error(statusData.error || "Failed to fetch stock prices");
      }
    } catch (err: any) {
      setError(`Error fetching stock prices: ${err.message}`);
    }
  };

  const fetchIndicator = async (ticker: string, indicator: IndicatorId) => {
    try {
      setLoading(prev => ({ ...prev, [indicator]: true }));
      setError(null);

      const [postResIndicator, postResMarket] = await Promise.all([
        api.post(`/api/forecast/indicators/${ticker}/${indicator}/`),
        api.post(`/api/forecast/market/${ticker}/`),
      ]);

      const taskId = postResIndicator.data.task_id;
      const taskIdMarket = postResMarket.data.task_id;
      if (!taskId) throw new Error("No task_id returned for indicator");

      const [indicatorStatus, marketStatus] = await Promise.all([
        pollTaskStatus(`/api/forecast/indicators/status/${taskId}/`),
        pollTaskStatus(`/api/forecast/market/status/${taskIdMarket}/`),
      ]);

      if (indicatorStatus.status === "SUCCESS" && Array.isArray(indicatorStatus.result)) {
        const result: IndicatorDataPoint[] = indicatorStatus.result.map((d: any) => ({
          date: d.date,
          price: Number(d.price),
        }));
        setIndicatorData(prev => ({ ...prev, [indicator]: result }));
      } else {
        throw new Error(`${indicator} calculation failed`);
      }

      if (marketStatus.status === "SUCCESS" && Array.isArray(marketStatus.result)) {
        const m = marketStatus.result[0];
        if (m) {
          setStockData(prev => ({
            symbol: ticker,
            company_name: prev?.company_name || `${ticker} Corporation`,
            current_price: Number(m["Last Price"]) || 0,
            price_change_percent: Number(m["Price Change Percent"]) || 0,
            market_cap: m["Market Cap"] ? m["Market Cap"].toString() : "N/A",
            volume: Number(m["Last Volume"]) || 0,
          }));
        }
      }
    } catch (err: any) {
      setError(`Failed to fetch ${indicator}: ${err.message}`);
    } finally {
      setLoading(prev => ({ ...prev, [indicator]: false }));
    }
  };

  const handleIndicatorToggle = (indicator: IndicatorId) => {
    setSelectedIndicators(prev =>
      prev.includes(indicator)
        ? prev.filter(i => i !== indicator)
        : [...prev, indicator]
    );
  };

  const handleStockSubmit = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!stockSymbol.trim()) return;

    setIndicatorData({});
    setLoading({});
    setError(null);
    setPriceData([]);

    setStockData({
      symbol: stockSymbol.toUpperCase(),
      company_name: `${stockSymbol.toUpperCase()} Corporation`,
      current_price: 0,
      price_change_percent: 0,
      market_cap: "N/A",
      volume: 0,
    });

    fetchStockPrices(stockSymbol.toUpperCase());
    selectedIndicators.forEach(indicator => fetchIndicator(stockSymbol.toUpperCase(), indicator));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-left mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Stock Technical Indicators
          </h1>
          <p className="text-slate-600">
            Analyze stocks with professional technical indicators powered by real-time data
          </p>
        </div>

        {error && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-700">{error}</AlertDescription>
          </Alert>
        )}

        <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="grid lg:grid-cols-4 gap-4">
              <div className="lg:col-span-1 flex gap-2">
                <div className="flex-1 space-y-2">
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
                  <Button
                    onClick={handleStockSubmit}
                    disabled={Object.values(loading).some(Boolean)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {Object.values(loading).some(Boolean)
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Search className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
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

        {stockData ? <StockMetrics stockData={stockData} /> : (
          <Card className="border-0 shadow-lg animate-pulse">
            <CardContent className="p-6">
              <div className="h-24 bg-slate-200 rounded"></div>
            </CardContent>
          </Card>
        )}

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

        {selectedIndicators.length > 0 && priceData.length > 0 && Object.keys(indicatorData).length > 0 && (
          <Tabs value={selectedIndicators[0]} className="space-y-4">
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {selectedIndicators.map(indicator => (
                <TabsTrigger key={indicator} value={indicator} className="flex items-center gap-2">
                  <LineChart className="w-4 h-4" />{indicator}
                </TabsTrigger>
              ))}
            </TabsList>

            {selectedIndicators.map(indicator => (
              <TabsContent key={indicator} value={indicator}>
                {indicatorData[indicator] ? (
                  <StockChart
                    indicatorData={indicatorData[indicator]}
                    priceData={priceData}
                    indicatorName={indicator}
                    symbol={stockData?.symbol || stockSymbol}
                  />
                ) : (
                  <div className="h-80 animate-pulse bg-slate-200 rounded"></div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </div>
  );
}
