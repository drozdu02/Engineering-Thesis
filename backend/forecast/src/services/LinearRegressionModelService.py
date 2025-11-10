import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import yfinance as yf
import warnings

from typing import List, Dict
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import r2_score, mean_squared_error, mean_absolute_error, mean_absolute_percentage_error, root_mean_squared_error
from datetime import datetime
from pandas.tseries.offsets import BDay

from .IndicatorsService import IndicatorsService

warnings.filterwarnings("ignore")

class LinearRegressionModelService:
    """Service for Linear Regression Model forecasting."""
    def __init__(self, ticker: str, data_feature : str = "close"):
        self.ticker = ticker
        self.data_feature = self.__validate_feature(data_feature)
        self.data = self.__get_data_lr(ticker=ticker)
        self.indicators_service = IndicatorsService(ticker=self.ticker)
        self.all_indicators_data = self.indicators_service.all_indicators()

        self.use_hiperparameter_tuning = False
        self.model = None
        self.scaler = StandardScaler()
        self.best_params: Dict = None

        self.__create_features()

        self.features = ['PrevClose', 'High-low', 'Open-close', 'Volume', 'MA10', 'MA50']
        self.features.extend([
            'SMA20', 'EMA12', 'EMA26', 'RSI14', 'MACD',
            'BBMid20', 'BBUpper20', 'BBLower20', 'BBPercentB20', 'BBWidthB20',
            'DEMA14', 'ALMA', 'VStopSAR', 'VStopIsStop', 'VStopLower'
        ])

    def __get_data_lr(self, ticker: str) -> pd.DataFrame:
        """Fetch historical stock data using yfinance."""
        data = yf.download(
            tickers=ticker,
            start='2022-01-01',
            end=datetime.now().strftime('%Y-%m-%d')
        )
        data.columns = data.columns.get_level_values(0)
        return data.dropna()

    def __create_features(self):
        """Creating features for the Linear Regression model."""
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

    def __split_data(self) -> tuple:
        """Splitting data into training and testing sets."""
        X = self.data[self.features]
        y = self.data[self.data_feature]
        return train_test_split(X, y, test_size=0.2, random_state=123)

    def __train_model(self) -> LinearRegression:
        """Training the Linear Regression model with hyperparameter optimization."""
        X_train, X_test, y_train, y_test = self.__split_data()

        if self.use_hiperparameter_tuning:
            if self.best_params is None:
                self.hyperparameter_tuning()

            X_train_scaled = self.scaler.fit_transform(X_train)
            X_test_scaled = self.scaler.transform(X_test)

            if self.best_params['model_type'] == 'Ridge':
                self.model = Ridge(alpha=self.best_params['alpha'], random_state=42)
            else:
                self.model = Lasso(alpha=self.best_params['alpha'], random_state=42, max_iter=1000)

            self.model.fit(X_train_scaled, y_train)
            self.X_test = X_test_scaled
            self.y_test = y_test
            self.X_train_scaled = X_train_scaled
        else:
            self.model = LinearRegression()
            self.model.fit(X_train, y_train)
            self.X_test = X_test
            self.y_test = y_test


        y_pred = self.model.predict(self.X_test)
        r2 = r2_score(self.y_test, y_pred)
        mae = mean_absolute_error(self.y_test, y_pred)
        mse = mean_squared_error(self.y_test, y_pred)
        rmse = root_mean_squared_error(self.y_test, y_pred)
        mape = mean_absolute_percentage_error(self.y_test, y_pred)


        # plt.figure(figsize=(8, 6))
        # plt.scatter(self.y_test, y_pred, alpha=0.6, label='Dane testowe')
        # plt.plot(
        #     [min(self.y_test), max(self.y_test)],
        #     [min(self.y_test), max(self.y_test)],
        #     'r--',
        #     label='Idealne dopasowanie'
        # )
        # plt.title(f'Wydajność modelu Regresji Liniowej')
        # plt.xlabel('Rzeczywiste wartości')
        # plt.ylabel('Przewidywane wartości')
        # plt.legend()
        # plt.grid(True, linestyle='--', alpha=0.6)
        # plt.show()

        return self.model

    def __validate_feature(self, data_feature : str) -> str:
        """Validate the feature to be predicted."""
        allowed_features = ['open', 'close']
        feature_lower = data_feature.lower().strip()
        if feature_lower not in allowed_features:
            raise ValueError(f"Unsupported feature: {feature_lower}")
        return feature_lower.capitalize()


    def hyperparameter_tuning(self, cv: int = 3, n_jobs: int = -1) -> Dict[str, any]:
        """Perform hyperparameter tuning for Ridge and Lasso regression."""
        X_train, _, y_train, _ = self.__split_data()

        X_train_scaled = self.scaler.fit_transform(X_train)

        param_grid = {
                'alpha' : np.logspace(-4, -4, 20),
            }

        best_score = -np.inf
        best_model_type = None
        best_alpha = None

        ridge = Ridge(random_state=42)
        ridge_search = GridSearchCV(
            estimator=ridge,
            param_grid=param_grid,
            cv=cv,
            verbose=1,
            n_jobs=n_jobs
        )
        ridge_search.fit(X_train_scaled, y_train)

        lasso = Lasso(random_state=42, max_iter=1000)
        lasso_search = GridSearchCV(
            estimator=lasso,
            param_grid=param_grid,
            cv=cv,
            verbose=1,
            n_jobs=n_jobs
        )
        lasso_search.fit(X_train_scaled, y_train)
        if ridge_search.best_score_ > lasso_search.best_score_:
            best_score = ridge_search.best_score_
            best_model_type = 'Ridge'
            best_alpha = ridge_search.best_params_['alpha']
        else:
            best_score = lasso_search.best_score_
            best_model_type = 'Lasso'
            best_alpha = lasso_search.best_params_['alpha']

        self.best_params = {
            "model_type": best_model_type,
            "alpha": best_alpha,
            "cv_score": best_score
            }

        return self.best_params


    def __evaluate_model(self) -> float:
        """Evaluate the trained model using R² score."""
        y_pred = self.model.predict(self.X_test)
        mse = mean_squared_error(self.y_test, y_pred)
        mae = mean_absolute_error(self.y_test, y_pred)
        r2 = r2_score(self.y_test, y_pred)
        rmse = root_mean_squared_error(self.y_test, y_pred)
        mape = mean_absolute_percentage_error(self.y_test, y_pred)
        return r2 * 100

    def __create_future_data(self, days_ahead=1) -> pd.DataFrame:
        """Create future data for prediction."""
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
        future_data = future_data.infer_objects(copy=False).ffill() # Bylo fillna(0)

        if self.use_hiperparameter_tuning:
            future_data_scaled = self.scaler.transform(future_data)
            return future_data_scaled

        return future_data

    def __predict_future(self, days_ahead=1) -> List:
        """Predict future stock prices."""
        future_data = self.__create_future_data(days_ahead)
        predictions = self.model.predict(future_data)
        predictions = np.ravel(predictions)
        return predictions.tolist()

    def __analyze_signals(self) -> Dict[str, str]:
        """Analyze technical indicators to generate trading signals."""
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

    def predict(self) -> List[Dict[str, any]]:
        """Main method to train the model, evaluate it, predict future prices, and analyze signals."""
        self.__train_model()
        metrics = self.__evaluate_model()
        future_price = self.__predict_future(days_ahead=1)
        future_signals = self.__analyze_signals()
        dates = self.data.index.strftime("%Y-%m-%d").tolist()
        prices = self.data[self.data_feature].tolist()
        chart_data = {
            "dates" : dates,
            "prices" : prices,
        }
        return [
            {
                "accuracy": {"R2" : metrics},
                "future_price": future_price,
                "future_signals": future_signals,
                "extra": None,
                "chart_data": {
                    "prices": chart_data,
                    "forecast": future_price[0],
                }
            }
        ]






