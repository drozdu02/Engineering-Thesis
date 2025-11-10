import pandas as pd
import matplotlib.pyplot as plt
import warnings
import itertools
import numpy as np

from statsmodels.tsa.statespace.sarimax import SARIMAX
from statsmodels.tsa.stattools import adfuller
from statsmodels.tsa.stattools import acf, pacf
from typing import List, Dict
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error, r2_score

from .process_data import ProcessData

warnings.filterwarnings("ignore")

class SARIMAModelService:
    """Service for SARIMA model training and forecasting."""
    def __init__(self, ticker: str, data_feature: str = 'close', use_tuning : bool = False):
        self.ticker = ticker
        self.use_tuning = use_tuning

        self.order = (0, 0, 0)
        self.seasonal_order = (0, 0, 0, 0)
        self.data_feature = self.__validate_feature(data_feature)
        self.data = ProcessData().get_data_sarima(ticker=self.ticker)
        self.model = self.__train_sarima()

    def __validate_feature(self, data_feature: str) -> str:
        """Validate the data feature."""
        allowed_features = ['open', 'close']
        feature_lower = data_feature.lower().strip()
        if feature_lower not in allowed_features:
            raise ValueError(f"Unsupported feature: {feature_lower}")
        return feature_lower.capitalize()

    def __check_stationarity(self, series: pd.Series) -> str:
        """Check if the time series is stationary using the Augmented Dickey-Fuller test."""
        series = series.dropna()
        res = adfuller(series)
        return 'Stationary' if res[1] < 0.05 else 'Non-Stationary'

    def __stationarize_data(self, data: pd.DataFrame) -> pd.DataFrame:
        """Stationarize the data if necessary."""
        series_col = self.data_feature
        if self.__check_stationarity(data[series_col]) == 'Non-Stationary':
            data[f'{series_col}_diff_1'] = data[series_col].diff()
            data = data.dropna()
        if self.__check_stationarity(data[f'{series_col}_diff_1']) != 'Stationary':
            raise ValueError("Data could not be stationarized.")
        return data
    
    def __find_optimal_sarima(self, data : pd.Series, 
                              p_values = range(0, 3),
                              d_values = range(0, 3),
                              q_values = range(0, 3),
                              P_values = range(0, 3),
                              D_values = range(0, 3),
                              Q_values = range(0, 3),
                              s = [0, 12]
                              ) -> Dict[str, any]:
        """Find optimal SARIMA parameters using AIC criterion."""
        best_score, best_cfg = float("inf"), None
        result = []
        for order in itertools.product(p_values, d_values, q_values):
            for seasonal_order in itertools.product(P_values, D_values, Q_values, s):
                try:
                    model = SARIMAX(data, 
                                    order=order, 
                                    seasonal_order=seasonal_order, 
                                    enforce_stationarity=False,
                                    enforce_invertibility=False
                                    )
                    model_fit = model.fit(disp=False)
                    aic = model_fit.aic
                    result.append((order, seasonal_order, aic))
                    if aic < best_score:
                        best_score, best_cfg = aic, (order, seasonal_order)
                except:
                    continue
        
        parameters = {
            "order" : best_cfg[0],
            "seasonal_order" : best_cfg[1],
            "aic" : best_score,
        }
        return parameters

    def __sarima_data(self) -> pd.DataFrame:
        """Prepare data for SARIMA modeling."""
        data = self.__stationarize_data(self.data.copy())
        if isinstance(data.index, pd.MultiIndex):
            data = data.reset_index()
        sarima_data = data[[self.data_feature, f'{self.data_feature}_diff_1']].copy()
        if 'Date' in data.columns:
            sarima_data['Date'] = pd.to_datetime(data['Date'])
            sarima_data.set_index('Date', inplace=True)
        else:
            sarima_data.index = pd.to_datetime(sarima_data.index)
        return sarima_data

    def __train_sarima(self, order=None, seasonal_order=None) -> SARIMAX: 
        """Train the SARIMA model, with optional hyperparameter tuning.""" 
        sarima_data = self.__sarima_data() 
        y = sarima_data[f'{self.data_feature}_diff_1'] 
        if self.use_tuning: 
            tuned = self.__find_optimal_sarima(y) 
            order, seasonal_order = tuned['order'], tuned['seasonal_order'] 
        else: 
            order = self.order if order is None else order 
            seasonal_order = self.seasonal_order if seasonal_order is None else seasonal_order 

        model = SARIMAX(y, order=order, seasonal_order=seasonal_order, enforce_stationarity=False, enforce_invertibility=False) 
        model_fit = model.fit(disp=False) 
        fitted_vals = model_fit.fittedvalues 
        mae = mean_absolute_error(y, fitted_vals) 
        mape = mean_absolute_percentage_error(y, fitted_vals) 
        r2 = r2_score(y, fitted_vals) 
        mse = mean_squared_error(y, fitted_vals) 
        rmse = mse ** 0.5 
        print(f"MAE={mae:}, MAPE={mape}, RMSE={rmse}, R²={r2}") 
        return model_fit

    def __forecast_sarima(self, model_fit, steps=4) -> List[float]:
        """Generate SARIMA forecast."""
        last_price = self.data[self.data_feature].iloc[-1]
        forecast_diffs = model_fit.forecast(steps=steps)
        forecast_prices = []
        for diff in forecast_diffs:
            last_price += diff
            forecast_prices.append(float(last_price))
        return forecast_prices

    def __plot_training_performance(self):
        """Plot the training performance of the SARIMA model."""
        sarima_data = self.__sarima_data()
        original_prices = sarima_data[self.data_feature].values
        fitted_diffs = self.model.fittedvalues

        last_price = original_prices[0]
        fitted_prices = [last_price]
        for diff in fitted_diffs:
            last_price += diff
            fitted_prices.append(last_price)

        fitted_prices = fitted_prices[1:]

        dates = sarima_data.index

        fig, ax = plt.subplots(figsize=(12, 6))
        ax.plot(dates, original_prices, label='Actual prices',
                color='blue', linewidth=2)
        ax.plot(dates, fitted_prices, label='Model prediction (fitted)',
                color='red', linestyle='--', linewidth=2)
        ax.set_title(f'SARIMA Model Performance',
                    fontsize=13, fontweight='bold')
        ax.set_xlabel('Date', fontsize=11)
        ax.set_ylabel('Price', fontsize=11)
        ax.legend(loc='best')
        ax.grid(alpha=0.3)
        plt.xticks(rotation=45)
        plt.tight_layout()
        plt.show()

    def predict(self, steps=1) -> List[Dict[str, any]]:
        """Generate SARIMA forecast and prepare the result."""
        sarima_data = self.__sarima_data()

        prices = sarima_data[self.data_feature].astype(float).values.tolist()

        if any(isinstance(p, list) for p in prices):
            prices = [float(p[0]) for p in prices]
        dates = [d.strftime('%Y-%m-%d') for d in sarima_data.index]
        forecast_prices = self.__forecast_sarima(self.model, steps=steps)
        last_forecast = forecast_prices[-1]

        result = [{
            "accuracy": None,
            "future_price": forecast_prices,
            "future_signals": None,
            "extra": None,
            "chart_data": {
                "prices": {
                    "dates": dates,
                    "prices": prices
                },
                "forecast": last_forecast
            }
        }]

        return result

