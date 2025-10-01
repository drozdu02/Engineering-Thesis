'use client';
import React, { useState } from "react";

import api from "../api/lib/api";
import IndicatorSelector from "../components/analytics/indicator-selector";
import { IndicatorDataPoint, StockData } from "../components/analytics/indicator-selector";
import { StockPriceDataPoint } from "../components/analytics/stock-chart";
import SidebarComponentAnalytics from "../components/analytics/sidebar-component-analytics";
type IndicatorId = string;

export default function Analytics() {
  const [stockSymbol, setStockSymbol] = useState("AAPL");
  const [selectedIndicators, setSelectedIndicators] = useState<IndicatorId[]>([]);
  const [timeframe, setTimeframe] = useState("1M");
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [priceData, setPriceData] = useState<StockPriceDataPoint[]>([]);
  const [indicatorData, setIndicatorData] = useState<Record<IndicatorId, IndicatorDataPoint[]>>({} as Record<IndicatorId, IndicatorDataPoint[]>);
  const [loading, setLoading] = useState<Record<IndicatorId, boolean>>({} as Record<IndicatorId, boolean>);
  const [error, setError] = useState<string | null>(null);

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
    <SidebarComponentAnalytics/>
  );
}
