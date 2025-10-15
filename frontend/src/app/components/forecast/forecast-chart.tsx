import {Line} from "react-chartjs-2";
import { BarChart } from "lucide-react";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
  Title,
} from "chart.js";
import zoomPlugin from "chartjs-plugin-zoom";
ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
  Title,
  zoomPlugin
);


interface ChartData {
  prices: {
    dates: string[];
    prices: number[];
  };
  forecast: number;
}

interface ForecastChartProps {
  chartData?: ChartData;
  daysToShow?: number;
}

export default function ForecastChart({ chartData, daysToShow = 30 }: ForecastChartProps) {
  if (!chartData?.prices?.prices?.length) {
    return (
      <div className="text-center text-slate-500 h-96 flex flex-col items-center justify-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
        <BarChart className="w-12 h-12 mb-4 opacity-50" />
        <p className="font-medium">Space for the forecast chart</p>
        <p className="text-sm">
          The graph will be displayed here after the forecast has been generated
        </p>
      </div>
    );
  }

  const allDates = chartData.prices.dates;
  const allPrices = chartData.prices.prices;

  const startIdx = Math.max(allDates.length - daysToShow, 0);
  const dates = allDates.slice(startIdx);
  const prices = allPrices.slice(startIdx);

  const lastDate = new Date(dates[dates.length - 1]);
  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + 1);
  const nextDateStr = nextDate.toISOString().split("T")[0];

  const labels = [...dates, nextDateStr];

  const data = {
    labels,
    datasets: [
      {
        label: "Historical price (last 30 days)",
        data: [...prices, null],
        borderColor: "rgba(54, 162, 235, 1)",
        backgroundColor: "rgba(54, 162, 235, 0.2)",
        tension: 0.3,
        borderWidth: 2,
        pointRadius: 2,
        fill: false,
      },
      {
        label: "Forecast",
        data: [...prices.map(() => null), chartData.forecast],
        borderColor: "rgba(255, 99, 132, 1)",
        backgroundColor: "rgba(255, 99, 132, 1)",
        borderWidth: 0,
        pointRadius: 7,
        pointHoverRadius: 9,
        showLine: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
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
    layout: {
      padding: { right: 40 },
    },
    scales: {
      x: {
        title: { display: true, text: "Date" },
        grid: { display: false },
      },
      y: {
        beginAtZero: false,
        grid: { color: "rgba(0, 0, 0, 0.1)" },
      },
    },
  };

  return (
    <div className="h-96">
      <Line data={data} options={options} />
    </div>
  );
}