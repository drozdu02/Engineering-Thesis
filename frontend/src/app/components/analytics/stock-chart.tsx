import React from "react";
import { IndicatorDataPoint } from "@/app/api/lib/types";
import { Line } from "react-chartjs-2";
export interface StockPriceDataPoint {
  date: string;
  close: number;
}
interface StockChartProps {
  indicatorData: IndicatorDataPoint[];
  priceData: StockPriceDataPoint[];
  indicatorName: string;
  symbol: string;
}

const StockChart: React.FC<StockChartProps> = ({ indicatorData, priceData, indicatorName, symbol }) => {
  const chartData = {
    labels: indicatorData.map(d => d.date),
    datasets: [
      {
        label: `${symbol} - Close Price`,
        data: priceData.map(d => d.close),
        borderColor: "rgba(34,197,94,0.8)",
        backgroundColor: "rgba(34,197,94,0.3)",
        yAxisID: "y",
      },
      {
        label: `${symbol} - ${indicatorName}`,
        data: indicatorData.map(d => d.price),
        borderColor: "rgba(59,130,246,0.8)",
        backgroundColor: "rgba(59,130,246,0.3)",
        yAxisID: "y1",
      },
    ],
  };

  const options = {
    responsive: true,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: { position: "top" as const },
      tooltip: { mode: "index" as const, intersect: false },
      zoom: {
        pan: { enabled: true, mode: "x" as const },
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          drag: { enabled: false },
          mode: "x" as const,
        },
      },
    },
    stacked: false,
    scales: {
      y: {
        type: "linear" as const,
        display: true,
        position: "left" as const,
        title: {
          display: true,
          text: "Close Price",
        },
      },
      y1: {
        type: "linear" as const,
        display: true,
        position: "right" as const,
        title: {
          display: true,
          text: indicatorName,
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default StockChart;