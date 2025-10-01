import ForecastSignals from "./forecast-signals";

interface ForecastAccuracy {
  MAE?: number;
  RMSE?: number;
  MAPE?: number;
  R2?: number;
}

interface ForecastSummaryMetricsProps {
  futurePrice?: number[];
  accuracy?: ForecastAccuracy;
  futureSignals?: {
    RSI: string;
    MACD: string;
    Bollinger_Bands: string;
    Trend: string;
  } | null;
}

export default function ForecastSummaryMetrics({
  futurePrice,
  accuracy,
  futureSignals,
}: ForecastSummaryMetricsProps) {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="text-center">
        <div className="text-2xl font-bold text-slate-400 mb-1">
          {futurePrice?.[0]?.toFixed(2) ?? "---"}
        </div>
        <div className="text-sm text-slate-600">Forecast for the next day</div>
      </div>

      <div className="text-center">
        {accuracy ? (
          <ul className="text-sm text-slate-600 mt-2 space-y-1">
            {accuracy.R2 !== undefined ? (
              <li>R²: {accuracy.R2.toFixed(3)}</li>
            ) : (
              <>
                <li>MAE: {accuracy.MAE?.toFixed(2) ?? "---"}</li>
                <li>RMSE: {accuracy.RMSE?.toFixed(2) ?? "---"}</li>
                <li>
                  MAPE: {accuracy.MAPE ? `${(accuracy.MAPE * 100).toFixed(2)}%` : "---"}
                </li>
              </>
            )}
          </ul>
        ) : (
          <div className="text-sm text-slate-400">No data available</div>
        )}
        <div className="text-sm text-slate-600 mt-1">Model accuracy</div>
      </div>

      <ForecastSignals futureSignals={futureSignals} />
    </div>
  );
}