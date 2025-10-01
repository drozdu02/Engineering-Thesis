interface ForecastSignalsProps{
    futureSignals? : {
        RSI : string;
        MACD: string;
        Bollinger_Bands : string;
        Trend : string;
    } | null;
}

export default function ForecastSignals({ futureSignals } : ForecastSignalsProps){
    return (
        <div className="text-center">
            {futureSignals ? (
                <ul className="text-sm text-slate-600 mt-2 space-y-1">
                    <li>RSI: {futureSignals.RSI}</li>
                    <li>MACD: {futureSignals.MACD}</li>
                    <li>Bollinger Bands: {futureSignals.Bollinger_Bands}</li>
                    <li>Trend: {futureSignals.Trend}</li>
                </ul>
            ) : (
                <div className="text-sm text-slate-400 mt-2">No data available</div>
            )}
            <div className="text-sm text-slate-600 mt-1">Confidence level</div>
        </div>
    )
}