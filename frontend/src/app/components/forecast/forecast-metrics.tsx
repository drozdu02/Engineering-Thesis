import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface ForecastMetricsProps {
  futureSignals?: { RSI: string; MACD: string; Bollinger_Bands: string; Trend: string } | null;
};

const descriptions: Record<string, string> = {
  RSI: "Relative strength index. Shows whether an asset is overbought or oversold.",
  MACD: "Trend and momentum indicator. Helps identify trend changes.",
  BollingerBands: "Shows the upper and lower limits of typical price movement, helps assess volatility.",
  Trend: "The general directional trend of the market or instrument.",
};

export default function ForecastMetrics( { futureSignals } : ForecastMetricsProps){
    const metrics = ["RSI", "MACD", "Bollinger Bands", "Trend"];
    return (
        <TooltipProvider>
            <ul className="text-sm text-slate-600 mt-2 space-y-2 text-left">
                {metrics.map((metric) => (
                <li key={metric} className="flex items-center gap-1">
                    <strong>{metric}:</strong>
                    <UITooltip>
                    <TooltipTrigger asChild>
                        <Info className="w-4 h-4 text-blue-400 cursor-pointer" />
                    </TooltipTrigger>
                    <TooltipContent>{descriptions[metric]}</TooltipContent>
                    </UITooltip>
                    <span>{futureSignals?.[metric.replace(" ", "_") as keyof typeof futureSignals] ?? "---"}</span>
                </li>
                ))}
            </ul>
            <div className="text-sm text-slate-600 mt-1">Confidence level</div>
        </TooltipProvider>
  );

};