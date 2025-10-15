import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface NewsFilterProps{
    ticker : string;
    newsType : string;
    onTickerChange : (value : string) => void;
    onNewsTypeChange : (value : string) => void;
    onSearch : () => void;
    isLoading : boolean;


}


export default function NewsFilter({
    ticker, newsType, onTickerChange, onNewsTypeChange, onSearch, isLoading
} : NewsFilterProps){

    const handleSubmit = (e : React.FormEvent) => {
        e.preventDefault();
        onSearch();
    }

return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-12"
    >
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Ticker Input */}
            <div className="space-y-3">
              <Label htmlFor="ticker" className="text-sm font-semibold text-gray-700">
                Company ticker
              </Label>
              <div className="relative">
                <Input
                  id="ticker"
                  placeholder="np. AAPL, TSLA, MSFT"
                  value={ticker}
                  onChange={(e) => onTickerChange(e.target.value.toUpperCase())}
                  className="h-12 pl-4 pr-4 text-lg font-medium border-2 border-gray-200 focus:border-[#0A2463] rounded-xl transition-all"
                />
              </div>
              <p className="text-xs text-gray-500">
                Enter the company's ticker
              </p>
            </div>

            {/* News Type Select */}
            <div className="space-y-3">
              <Label htmlFor="newsType" className="text-sm font-semibold text-gray-700">
                News category
              </Label>
              <Select value={newsType} onValueChange={onNewsTypeChange}>
                <SelectTrigger className="h-12 text-lg border-2 border-gray-200 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      General news
                    </div>
                  </SelectItem>
                  <SelectItem value="earnings">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      Financial results
                    </div>
                  </SelectItem>
                  <SelectItem value="acquisitions">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      Acquisitions and M&A
                    </div>
                  </SelectItem>
                  <SelectItem value="regulatory">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-orange-500" />
                      Regulations
                    </div>
                  </SelectItem>
                  <SelectItem value="market_analysis">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-pink-500" />
                      Market analyses
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Select the type of news you are interested in

              </p>
            </div>
          </div>

          {/* Search Button */}
          <Button
            type="submit"
            disabled={isLoading || !ticker.trim()}
            className="w-full h-14 bg-gradient-to-r from-[#0A2463] to-[#1e3a8a] hover:from-[#0d2d7a] hover:to-[#2563eb] text-white rounded-xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-5 h-5 mr-2 animate-pulse" />
                Searching...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                Search for news
              </>
            )}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}