import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from "lucide-react";
import { StockData } from "./indicator-selector";
const StockMetrics = ({ stockData }: { stockData: StockData | null }) => {
  if (!stockData) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <p className="text-gray-500 text-center">Enter a stock symbol to view metrics</p>
        </CardContent>
      </Card>
    );
  }

  const isPositive = stockData.price_change >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="lg:col-span-2 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">{stockData.symbol}</h3>
              <p className="text-sm text-gray-600 mt-1">{stockData.company_name}</p>
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${
              isPositive
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {isPositive ? "+" : ""}{stockData.price_change_percent.toFixed(2)}%
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">${stockData.current_price.toFixed(2)}</span>
            <span className={`text-lg font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}>
              {isPositive ? "+" : ""}{stockData.price_change.toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-blue-500" />
            Market Cap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xl font-bold">{stockData.market_cap}</div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-purple-500" />
            Volume
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xl font-bold">{stockData.volume.toLocaleString()}</div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StockMetrics;