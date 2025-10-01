import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon, BarChart } from "lucide-react";
import TradingViewWidget from "./TradingViewWidget";

interface ForecastSummaryProps{
    stockSymbol : string;
    Icon? : LucideIcon
}

export default function StockChart({ stockSymbol, Icon } : ForecastSummaryProps){
    return (
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {Icon && <Icon className="w-5 h-5" />}
                    Chart for {stockSymbol || "(company abbreviation)"}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-96 flex items-center justify-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
                    {!stockSymbol ? (
                    <div className="text-center text-slate-500">
                        <BarChart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p className="font-medium">Space for the company chart</p>
                            <p className="text-sm">A chart will be displayed here after entering the company name.</p>
                    </div>
                    ) : (
                    <TradingViewWidget symbol={stockSymbol}/>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}