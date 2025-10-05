import { LucideIcon } from "lucide-react";
import { BarChart3, Calculator, User, BarChart2, Newspaper } from "lucide-react";

export type Indicator = "SMA" | "EMA" | "RSI" | "MACD" | "BB";
export type SentimentKey = "positive" | "negative" | "neutral";
export type IndicatorId = string;

export interface NavigationItem {
  title: string;
  icon: LucideIcon;
  url: string;
}


export interface StockDataPoint {
  date: string;
  price: number;
  volume: number;
  [key: string]: number | string;
}

export interface TaskTriggerResponse {
  task_id: string;
}

export interface TaskStatusResponse {
  status: "PENDING" | "SUCCESS" | "FAILURE";
  result?: StockDataPoint[];
}

export type UploadedImage = {
  file: File;
  url: string;
  name: string;
};

export interface AnalysisResult {
  prediction: 'spadek' | 'wzrost';
  confidence: number;

  performance_metrics?: {
    preprocessing_time?: number;
    prediction_time?: number;
    total_time?: number;
  };

  task_id?: string;
  metadata?: {
    original_name?: string;
    mime_type?: string;
    file_hash?: string;
    user_id?: number;
  };
}


export interface User {
    email?: string;
    username?: string;
    [key: string]: any;
  }



export interface NewsItem {
  title: string;
  summary: string;
  sentiment: "positive" | "negative" | "neutral" | string;
  date: string;
  source: string;
  url?: string;
}

export interface NewsCardProps {
  news: NewsItem;
  index: number;
}


export interface NewsGridProps {
  news: NewsItem[];
  ticker: string;
}


export const navigationItems: NavigationItem[] = [
    { title: 'Forecast', icon: BarChart3, url: '/forecast' },
    {title : 'Image Analysis', icon : BarChart2, url: '/image-forecast'},
    { title: 'Analytics', icon: Calculator, url: '/analytics' },
    {title : 'News', icon : Newspaper, url : '/financial-news'},
    {title : 'Manage your account', icon : User, url: '/manage-account'},

  ];


export interface FinancialNewsData {
  title: string;
  summary: string;
  date: string;
  url?: string;
  source : string;
}

export interface MarketStatusData {
  "Last Price": number;
  "Market Cap": number;
  "Last Volume": number;
  "Price Change Percent": number;
}


export interface IndicatorDataPoint {
  date: string;
  price: number;
}

export interface ProcessedDataPoint {
  date: string;
  price: number;
  formattedDate: string;
}

export interface StockData {
  symbol: string;
  company_name: string;
  current_price: number;
  price_change_percent: number;
  market_cap: string;
  volume: number;
}





export interface TaskStatus {
  task_id: string;
  status: "PENDING" | "SUCCESS" | "FAILURE";
  result?: IndicatorDataPoint[];
  error?: string;
}

interface IndicatorSelectorProps {
  selectedIndicators: IndicatorId[];
  onIndicatorToggle: (indicator: IndicatorId) => void;
  loading: Record<IndicatorId, boolean>;
}