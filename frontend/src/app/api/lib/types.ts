// types.ts
export type Indicator = "SMA" | "EMA" | "RSI" | "MACD" | "BB";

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