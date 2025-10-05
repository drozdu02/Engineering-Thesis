import React from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { IndicatorId} from "@/app/api/lib/types";




interface IndicatorSelectorProps {
  selectedIndicators: IndicatorId[];
  onIndicatorToggle: (indicator: IndicatorId) => void;
  loading: Record<IndicatorId, boolean>;
}

const IndicatorSelector: React.FC<IndicatorSelectorProps> = ({ selectedIndicators, onIndicatorToggle, loading }) => {
  const indicators: { id: IndicatorId; name: string; description: string }[] = [
    { id: "sma", name: "Simple Moving Average", description: "SMA 20 & 50" },
    { id: "ema", name: "Exponential Moving Average", description: "EMA 12 & 26" },
    { id: "rsi", name: "Relative Strength Index", description: "14 periods" },
    { id: "macd", name: "MACD", description: "12, 26, 9" },
    { id: "bollinger", name: "Bollinger Bands", description: "20 periods" },
    { id: "dema", name: "Dema", description: "14" },
    { id: "alma", name: "Alma", description: "20" },
    { id: "volatility", name: "Volatility", description: "20" },
  ];

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex flex-wrap gap-2">
        {[...Array(3)].map((_, i) => (
          <Button key={i} variant="outline" size="sm" disabled>
            <Loader2 className="w-4 h-4 animate-spin" />
          </Button>
        ))}
      </div>
    );
  }

  return (
    <div>
      <Label className="text-base font-medium mb-3 block">Technical Indicators</Label>
      <div className="flex flex-wrap gap-2">
        {indicators.map((indicator) => {
          const isSelected = selectedIndicators.includes(indicator.id);
          const isLoading = loading?.[indicator.id] || false;


          return (
            <Button
              key={indicator.id}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              onClick={() => onIndicatorToggle(indicator.id)}
              disabled={isLoading}
              className={"text-white flex items-center bg-blue-600 hover:bg-blue-700 gap-2 transition-all duration-200"}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span className="font-medium">{indicator.name}</span>}
              {isSelected && !isLoading && <span className="text-xs">✓</span>}
            </Button>
          );
        })}
      </div>
      <p className="text-sm text-gray-500 mt-2">Select indicators to overlay on your charts</p>
    </div>
  );
};

export default IndicatorSelector;
