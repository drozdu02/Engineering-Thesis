import numpy as np
import yfinance as yf
from sklearn.preprocessing import MinMaxScaler
import pandas as pd
from curl_cffi import requests
import tensorflow as tf
import os

class ProcessData:
    """Class for processing financial data for various forecasting models."""
    def __init__(self):
        self.window_size = 60
        self.forecast_horizon = 1
        self.session = requests.Session(impersonate="chrome")


    def get_data(self, ticker: str, data_feature: str, period: str = '2y'):
        """Get method for data retrieval."""
        df = yf.download(tickers=ticker, period=period)

        if isinstance(df.columns, pd.MultiIndex):
            if (data_feature, ticker) in df.columns:
                series = df[(data_feature, ticker)]
            elif data_feature in df.columns.get_level_values(0):
                series = df[data_feature].iloc[:, 0]
            else:
                raise KeyError(f"Feature '{data_feature}' not found in MultiIndex columns {df.columns}")
        else:
            if data_feature not in df.columns:
                raise KeyError(f"Feature '{data_feature}' not found in columns {df.columns}")
            series = df[data_feature]
        
        test = yf.Ticker(ticker)

        return series.values.reshape(-1, 1)

    def get_data_sarima(self, ticker: str, period="10y", interval="1d") -> pd.DataFrame:
        """Get method for SARIMA data retrieval."""
        data = yf.download(tickers=ticker, period=period, interval=interval)
        data = data.reset_index()
        return data

    @staticmethod
    def get_data_logistic_regression(ticker : str, period : str) -> pd.DataFrame:
        """Get method for Logistic Regression data retrieval."""
        data = yf.download(tickers=ticker, period=period)
        return data
    



    @staticmethod
    def get_data_arima(ticker : str, period="1y") -> pd.DataFrame: 
        """Get method for ARIMA data retrieval."""
        data = yf.download(tickers=ticker, period=period)
        return data

    def get_data_lr(self, ticker: str, period : str = '2y'):
        """Get method for LR data retrieval."""
        data = yf.download(
            tickers=ticker,
            period=period,
            session=self.session
        )
        if data.empty:
            raise ValueError(f"No data for ticker: {ticker}")
        data = self.create_features_lr(data)
        return data

    def create_features_lr(self, data):
        """Create features for Linear Regression model."""
        data['PrevClose'] = data['Close'].shift(1)
        data['High-low'] = data['High'] - data['Low']
        data['Open-close'] = data['Open'] - data['Close']
        data['MA10'] = data['Close'].rolling(window=10).mean()
        data['MA50'] = data['Close'].rolling(window=50).mean()
        data.dropna(inplace=True)
        return data


    def create_window_bigru(self, data):
        """Create sliding windows for BiGRU model."""
        x, y = [], []
        for i in range(len(data)-self.window_size - self.forecast_horizon - 1):
            x.append(data[i : i + self.window_size])
            y.append(data[i + self.window_size : i + self.window_size + self.forecast_horizon])
        return np.array(x), np.array(y).reshape(-1, self.forecast_horizon)

    def create_window_bilstm(self, data):
        """Create sliding windows for BiLSTM model."""
        x, y = [], []
        for i in range(len(data)-self.window_size - self.forecast_horizon - 1):
            x.append(data[i : i + self.window_size])
            y.append(data[i + self.window_size : i + self.window_size + self.forecast_horizon])
        return np.array(x), np.array(y)

    def prepare_data(self, data, model):
        """Prepare data for deep learning models."""
        train_size = int(len(data) * 0.8)
        train_data = data[:train_size]
        test_data = data[train_size:]

        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled_train = scaler.fit_transform(train_data)
        scaled_test = scaler.transform(test_data)

        if model == 'bigru':
            x_train, y_train = self.create_window_bigru(scaled_train)
            x_test, y_test = self.create_window_bigru(
                np.concatenate([scaled_train[-self.window_size:], scaled_test], axis=0)
            )
        else:
            x_train, y_train = self.create_window_bilstm(scaled_train)
            x_test, y_test = self.create_window_bilstm(
                np.concatenate([scaled_train[-self.window_size:], scaled_test], axis=0)
            )

        return x_train, x_test, y_train, y_test, scaler


    def process_data_cnn(self):
        """Process data for CNN model."""
        base_dir = os.path.dirname(os.path.abspath(__file__))
        data_dir = os.path.join(base_dir, '..', 'data')
        data_dir = os.path.abspath(data_dir)

        data = tf.keras.utils.image_dataset_from_directory(data_dir)
        data = data.map(lambda x, y : (x / 255.0, y))

        return data


