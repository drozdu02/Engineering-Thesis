import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from "@/components/ui/select";

interface StockSelectorProps{
    stockSymbol : string;
    setStockSymbol: (val : string) => void;
    featureData : string;
    setFeatureData : (val : string) => void;
}

export default function StockSelector({stockSymbol, setStockSymbol, featureData, setFeatureData} : StockSelectorProps){
    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700">Company ticker</span>
            <Input type="text" placeholder="np. AAPL, MSFT, GOOGL" value={stockSymbol} onChange={(e) => setStockSymbol(e.target.value.toUpperCase())} className="w-48" />
            <span className="text-sm font-medium text-slate-700">Open/Close</span>
            <Select value={featureData} onValueChange={(val) => setFeatureData(val)}>
                <SelectTrigger className="w-48">
                    <SelectValue placeholder="Open/Close"/>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Close">Close</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}