import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score
from datetime import datetime
import yfinance as yf
from pandas.tseries.offsets import BDay
from .IndicatorsService import IndicatorsService

class LinearRegressionModelService:
    def __init__(self, ticker: str, data_feature : str = "close"):
        self.ticker = ticker
        self.data_feature = self.__validate_feature(data_feature)
        self.model = LinearRegression()
        self.data = self.get_data_lr(ticker)
        self.indicators_service = IndicatorsService(ticker=self.ticker)
        self.all_indicators_data = self.indicators_service.all_indicators()

        self.create_features()

        self.features = ['PrevClose', 'High-low', 'Open-close', 'Volume', 'MA10', 'MA50']
        self.features.extend([
            'SMA20', 'EMA12', 'EMA26', 'RSI14', 'MACD',
            'BBMid20', 'BBUpper20', 'BBLower20', 'BBPercentB20', 'BBWidthB20',
            'DEMA14', 'ALMA', 'VStopSAR', 'VStopIsStop', 'VStopLower'
        ])



    def get_data_lr(self, ticker: str):
        data = yf.download(
            tickers=ticker,
            start='2022-01-01',
            end=datetime.now().strftime('%Y-%m-%d')
        )
        data.columns = data.columns.get_level_values(0)
        return data.dropna()

    def create_features(self):
        target_column = self.data_feature
        self.data['PrevClose'] = self.data[target_column].shift(1)
        self.data['High-low'] = self.data['High'] - self.data['Low']
        self.data['Open-close'] = self.data['Open'] - self.data['Close']
        self.data['MA10'] = self.data['Close'].rolling(window=10).mean()
        self.data['MA50'] = self.data['Close'].rolling(window=50).mean()
        self.data['SMA20'] = self.all_indicators_data['SMA_20']
        self.data['EMA12'] = self.all_indicators_data['EMA_12']
        self.data['EMA26'] = self.all_indicators_data['EMA_26']
        self.data['RSI14'] = self.all_indicators_data['RSI_14']
        self.data['MACD'] = self.all_indicators_data['MACD']
        self.data['BBMid20'] = self.all_indicators_data['BB_Mid_20']
        self.data['BBUpper20'] = self.all_indicators_data['BB_Upper_20']
        self.data['BBLower20'] = self.all_indicators_data['BB_Lower_20']
        self.data['BBPercentB20'] = self.all_indicators_data['BB_PercentB_20']
        self.data['BBWidthB20'] = self.all_indicators_data['BB_Width_20']
        self.data['DEMA14'] = self.all_indicators_data['DEMA_14']
        self.data['ALMA'] = self.all_indicators_data['ALMA']
        self.data['VStopSAR'] = self.all_indicators_data['VStop_SAR']
        self.data['VStopIsStop'] = self.all_indicators_data['VStop_IsStop']
        self.data['VStopUpper'] = self.all_indicators_data['VStop_Upper']
        self.data['VStopLower'] = self.all_indicators_data['VStop_Lower']
        self.data.dropna(inplace=True)

    def split_data(self):
        X = self.data[self.features]
        y = self.data[self.data_feature]
        return train_test_split(X, y, test_size=0.2, random_state=123)

    def train_model(self):
        X_train, X_test, y_train, y_test = self.split_data()
        self.model.fit(X_train, y_train)
        self.X_test = X_test
        self.y_test = y_test
        return self.model

    def __validate_feature(self, data_feature : str):
        allowed_features = ['open', 'close']
        feature_lower = data_feature.lower().strip()
        if feature_lower not in allowed_features:
            raise ValueError(f"Unsupported feature: {feature_lower}")
        return feature_lower.capitalize()


    def evaluate_model(self):
        y_pred = self.model.predict(self.X_test)
        return r2_score(self.y_test, y_pred) * 100
    def create_future_data(self, days_ahead=1):
        last_row = self.data.iloc[-1]
        last_date = self.data.index[-1]
        future_dates = pd.bdate_range(start=last_date + BDay(1), periods=days_ahead)

        future_data = pd.DataFrame(index=future_dates, columns=self.features)
        target_column = self.data_feature
        for date in future_dates:
            future_data.loc[date, 'PrevClose'] = last_row[target_column]
            future_data.loc[date, 'High-low'] = last_row['High-low']
            future_data.loc[date, 'Open-close'] = last_row['Open-close']
            future_data.loc[date, 'Volume'] = last_row['Volume']
            future_data.loc[date, 'MA10'] = self.data['Close'].rolling(window=10).mean().iloc[-1]
            future_data.loc[date, 'MA50'] = self.data['Close'].rolling(window=50).mean().iloc[-1]
            future_data.loc[date, 'SMA20'] = self.data['SMA20'].iloc[-1]
            future_data.loc[date, 'EMA12'] = self.data['EMA12'].iloc[-1]
            future_data.loc[date, 'EMA26'] = self.data['EMA26'].iloc[-1]
            future_data.loc[date, 'RSI14'] = self.data['RSI14'].iloc[-1]
            future_data.loc[date, 'MACD'] = self.data['MACD'].iloc[-1]
            future_data.loc[date, 'BBMid20'] = self.data['BBMid20'].iloc[-1]
            future_data.loc[date, 'BBUpper20'] = self.data['BBUpper20'].iloc[-1]
            future_data.loc[date, 'BBLower20'] = self.data['BBLower20'].iloc[-1]
            future_data.loc[date, 'BBPercentB20'] = self.data['BBPercentB20'].iloc[-1]
            future_data.loc[date, 'BBWidthB20'] = self.data['BBWidthB20'].iloc[-1]
            future_data.loc[date, 'DEMA14'] = self.data['DEMA14'].iloc[-1]
            future_data.loc[date, 'ALMA'] = self.data['ALMA'].iloc[-1]
            future_data.loc[date, 'VStopSAR'] = self.data['VStopSAR'].iloc[-1]
            future_data.loc[date, 'VStopIsStop'] = self.data['VStopIsStop'].iloc[-1]
            future_data.loc[date, 'VStopLower'] = self.data['VStopLower'].iloc[-1]
        future_data = future_data.infer_objects(copy=False).fillna(0)
        return future_data.fillna(0)

    def predict_future(self, days_ahead=1):
        future_data = self.create_future_data(days_ahead)
        predictions = self.model.predict(future_data)
        predictions = np.ravel(predictions)
        return predictions.tolist()

    def analyze_signals(self):
        latest = self.data.iloc[-1]
        signals = {}

        rsi = latest['RSI14']
        signals['RSI'] = "Overbought" if rsi > 70 else "Oversold" if rsi < 30 else "Neutral"

        signals['MACD'] = "Bullish" if latest['MACD'] > 0 else "Bearish"


        current_price = latest[self.data_feature]
        bb_upper = latest['BBUpper20']
        bb_lower = latest['BBLower20']
        if current_price > bb_upper:
            signals['Bollinger_Bands'] = "Above Upper Band (Overbought)"
        elif current_price < bb_lower:
            signals['Bollinger_Bands'] = "Below Lower Band (Oversold)"
        else:
            signals['Bollinger_Bands'] = "Within Bands (Neutral)"

        sma_20 = latest['SMA20']
        sma_50 = latest['MA50']
        if current_price > sma_20 > sma_50:
            signals['Trend'] = "Strong Uptrend"
        elif current_price > sma_20 and sma_50 > sma_20:
            signals['Trend'] = "Weak Uptrend"
        elif current_price < sma_20 < sma_50:
            signals['Trend'] = "Strong Downtrend"
        else:
            signals['Trend'] = "Weak Downtrend"
        return signals

    def predict(self):
        self.train_model()
        accuracy = self.evaluate_model()
        future_price = self.predict_future(days_ahead=1)
        future_sygnals = self.analyze_signals()
        dates = self.data.index.strftime("%Y-%m-%d").tolist()
        prices = self.data[self.data_feature].tolist()
        chart_data = {
            "dates" : dates,
            "prices" : prices,
        }
        return [
            {
                "accuracy": {"R2" : accuracy},
                "future_price": future_price,
                "future_signals": future_sygnals,
                "extra": None,
                "chart_data": {
                    "prices": chart_data,
                    "forecast": future_price[0],
                }
            }
        ]






