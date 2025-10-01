import {Line} from "react-chartjs-2";
import { BarChart } from "lucide-react";

interface ChartData {
  prices: {
    dates: string[];
    prices: number[];
  };
  forecast: number;
}

interface ForecastChartProps {
  chartData?: ChartData;
}

export default function ForecastChart({ chartData }: ForecastChartProps) {
  if (!chartData?.prices?.prices?.length) {
    return (
      <div className="text-center text-slate-500 h-96 flex flex-col items-center justify-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
        <BarChart className="w-12 h-12 mb-4 opacity-50" />
        <p className="font-medium">Space for the forecast chart</p>
        <p className="text-sm">The graph will be displayed here after the forecast has been generated</p>
      </div>
    );
  }

  const dates = [...chartData.prices.dates];
  const prices = [...chartData.prices.prices];

  const lastDate = new Date(dates[dates.length - 1]);
  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + 1);
  const nextDateStr = nextDate.toISOString().split("T")[0];

  const labels = [...dates, nextDateStr];
  const forecastDataArr = [...prices.map(() => null), chartData.forecast ?? null];

  return (
    <div className="h-96">
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "Historical price",
              data: [...prices, null],
              borderColor: "rgba(54, 162, 235, 1)",
              backgroundColor: "rgba(54, 162, 235, 0.2)",
              tension: 0.3,
            },
            {
              label: "Forecast",
              data: forecastDataArr,
              borderColor: "rgba(255, 99, 132, 1)",
              backgroundColor: "rgba(255, 99, 132, 0.2)",
              borderDash: [5, 5],
              tension: 0.3,
            },
          ],
        }}
        options={{
          responsive: true,
          plugins: {
            legend: { position: "top" },
            tooltip: { mode: "index", intersect: false },
            zoom: {
              pan: { enabled: true, mode: "x" },
              zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: "x" },
            },
          },
          scales: {
            x: { title: { display: true, text: "Data" } },
            y: { beginAtZero: false },
          },
        }}
      />
    </div>
  );
}