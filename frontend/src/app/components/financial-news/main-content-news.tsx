'use client';
import { useState } from "react";
import { Loader2, TrendingUp, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import NewsFilter from "./news-filter";
import NewsGrid from "./news-grid";
import api from "@/app/api/lib/api";

import { FinancialNewsData } from "@/app/api/lib/types";

export default function MainContentNews() {
  const [ticker, setTicker] = useState("");
  const [newsType, setNewsType] = useState("general");
  const [news, setNews] = useState<FinancialNewsData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNews = async () => {
  if (!ticker.trim()) return;
  setIsLoading(true);
  setNews([]);

  try {
    const res = await api.post(`/api/forecast/news/${ticker}/`);
    const taskId = res.data.task_id;

    if (!taskId) throw new Error("No task ID returned from API");

    const interval = setInterval(async () => {
      try {
        const statusRes = await api.get(`/api/forecast/news/status/${taskId}/`);
        const status = statusRes.data.status;

        if (status === "SUCCESS") {
          const result = statusRes.data.result || [];
          const normalizedNews = result.map((item: any) => {
            const url = item['Link'];
            let source = "Unknown";

            try {
              const hostname = new URL(url).hostname;
              source = hostname.replace(/^www\./, "");
            } catch {}

            return {
              title: item['Title'],
              summary: item['Summary'],
              date: item['Publish date'],
              source: source,
              url: url,
            };
          });

          setNews(normalizedNews);
          clearInterval(interval);
          setIsLoading(false);
        } else if (status === "FAILURE") {
          console.error("Task failed");
          clearInterval(interval);
          setIsLoading(false);
        }
      } catch (err) {
        console.error("Error fetching task status:", err);
        clearInterval(interval);
        setIsLoading(false);
      }
    }, 1000);

  } catch (err: any) {
    console.error("Error fetching news:", err);
    setIsLoading(false);
  }
};

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Financial News</h1>
              <p className="text-slate-600">Latest news from the financial markets</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <NewsFilter
          ticker={ticker}
          newsType={newsType}
          onTickerChange={setTicker}
          onNewsTypeChange={setNewsType}
          onSearch={fetchNews}
          isLoading={isLoading}
        />

        {/* Loading State */}
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 text-[#0A2463] animate-spin mb-4" />
              <p className="text-gray-600 text-lg">Downloading news...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!isLoading && news.length === 0 && ticker && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No results for the selected ticker and category</p>
          </motion.div>
        )}

        {/* Initial State */}
        {!isLoading && news.length === 0 && !ticker && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <div className="w-20 h-20 bg-gradient-to-br from-[#0A2463] to-[#1e3a8a] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <TrendingUp className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Enter the company ticker</h2>
            <p className="text-gray-500 text-lg">Enter the stock symbol and select the news category</p>
          </motion.div>
        )}

        {!isLoading && news.length > 0 && <NewsGrid news={news} ticker={ticker} />}
      </div>
    </div>
  );
}
