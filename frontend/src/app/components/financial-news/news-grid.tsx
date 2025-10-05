'use client';
import NewsCard from "./news-card";
import { motion } from "motion/react";
import { FinancialNewsData } from "@/app/api/lib/types";


interface NewsGridProps {
  news: FinancialNewsData[];
  ticker: string;
}

export default function NewsGrid({ news, ticker }: NewsGridProps) {
  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">
          Aktualności dla <span className="text-[#0A2463]">{ticker.toUpperCase()}</span>
        </h2>
        <p className="text-gray-500 mt-2">
          Znaleziono {news.length} {news.length === 1 ? "wiadomość" : "wiadomości"}
        </p>
      </motion.div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {news.map((item, index) => (
          <NewsCard key={index} news={item} index={index} />
        ))}
      </div>
    </div>
  );
}
