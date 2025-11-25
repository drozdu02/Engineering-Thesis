interface StockData {
  symbol: string;
  data: any;
  timestamp: number;
}

interface ForecastData {
  id?: number;
  symbol: string;
  forecast: any;
  timestamp: number;
}

const DB_NAME = 'StockForecastDB';
const DB_VERSION = 1;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains('stocks')) {
        const stockStore = db.createObjectStore('stocks', { keyPath: 'symbol' });
        stockStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      if (!db.objectStoreNames.contains('forecasts')) {
        const forecastStore = db.createObjectStore('forecasts', {
          keyPath: 'id',
          autoIncrement: true,
        });
        forecastStore.createIndex('symbol', 'symbol', { unique: false });
        forecastStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
};

export const saveStockData = async (symbol: string, data: any): Promise<void> => {
  const db = await initDB();
  const transaction = db.transaction(['stocks'], 'readwrite');
  const store = transaction.objectStore('stocks');

  const stockData: StockData = {
    symbol,
    data,
    timestamp: Date.now(),
  };

  store.put(stockData);

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
};

export const getStockData = async (symbol: string): Promise<StockData | null> => {
  const db = await initDB();
  const transaction = db.transaction(['stocks'], 'readonly');
  const store = transaction.objectStore('stocks');

  return new Promise((resolve, reject) => {
    const request = store.get(symbol);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
};

export const saveForecast = async (symbol: string, forecast: any): Promise<number> => {
  const db = await initDB();
  const transaction = db.transaction(['forecasts'], 'readwrite');
  const store = transaction.objectStore('forecasts');

  const forecastData: ForecastData = {
    symbol,
    forecast,
    timestamp: Date.now(),
  };

  const request = store.add(forecastData);

  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result as number);
    request.onerror = () => reject(request.error);
  });
};

export const getForecastsBySymbol = async (symbol: string): Promise<ForecastData[]> => {
  const db = await initDB();
  const transaction = db.transaction(['forecasts'], 'readonly');
  const store = transaction.objectStore('forecasts');
  const index = store.index('symbol');

  return new Promise((resolve, reject) => {
    const request = index.getAll(symbol);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const clearOldData = async (maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> => {
  const db = await initDB();
  const transaction = db.transaction(['stocks', 'forecasts'], 'readwrite');
  const stockStore = transaction.objectStore('stocks');
  const forecastStore = transaction.objectStore('forecasts');
  
  const cutoffTime = Date.now() - maxAge;

  const stockIndex = stockStore.index('timestamp');
  const stockRequest = stockIndex.openCursor();

  stockRequest.onsuccess = (event) => {
    const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
    if (cursor) {
      if (cursor.value.timestamp < cutoffTime) {
        cursor.delete();
      }
      cursor.continue();
    }
  };

  const forecastIndex = forecastStore.index('timestamp');
  const forecastRequest = forecastIndex.openCursor();

  forecastRequest.onsuccess = (event) => {
    const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
    if (cursor) {
      if (cursor.value.timestamp < cutoffTime) {
        cursor.delete();
      }
      cursor.continue();
    }
  };
};