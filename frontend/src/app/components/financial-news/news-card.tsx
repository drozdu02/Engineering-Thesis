'use client';
import { motion } from "motion/react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ExternalLink, TrendingUp, TrendingDown, Minus, Newspaper } from "lucide-react";
import { FinancialNewsData } from "@/app/api/lib/types";


interface NewsCardProps {
  news: FinancialNewsData;
  index: number;
}

export default function NewsCard({ news, index }: NewsCardProps) {
  const getSentimentBadge = (sentiment?: string) => {
    const config = {
      positive: { color: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: <TrendingUp className="w-3 h-3" />, label: "Pozytywny" },
      negative: { color: "bg-rose-100 text-rose-800 border-rose-200", icon: <TrendingDown className="w-3 h-3" />, label: "Negatywny" },
      neutral: { color: "bg-gray-100 text-gray-800 border-gray-200", icon: <Minus className="w-3 h-3" />, label: "Neutralny" },
    };
    const key = sentiment?.toLowerCase() as keyof typeof config || "neutral";
    const c = config[key] || config.neutral;
    return <Badge className={`${c.color} border flex items-center gap-1 px-2 py-1`}>{c.icon}{c.label}</Badge>;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
      <Card className="h-full hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-[#D4AF37] bg-white overflow-hidden group">
        <div className="h-2 bg-gradient-to-r from-[#0A2463] to-[#1e3a8a] group-hover:from-[#D4AF37] group-hover:to-[#f59e0b] transition-all duration-300" />
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-[#0A2463] transition-colors">
                {news.title}
              </h3>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Newspaper className="w-5 h-5 text-[#0A2463]" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar className="w-3 h-3" />
              <span>{news.date}</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{news.summary}</p>
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-xs font-bold text-gray-600">{news.source.slice(0, 2).toUpperCase()}</span>
              </div>
            </div>
            {news.url && (
              <Button variant="ghost" size="sm" asChild className="hover:bg-[#0A2463] hover:text-white transition-colors">
                <a href={news.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
