import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import warnings

from typing import Tuple, Dict, List
from statsmodels.tsa.arima.model import ARIMA
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error
from pandas.tseries.offsets import BDay
from statsmodels.tsa.stattools import adfuller


# from .process_data import ProcessData
from process_data import ProcessData

warnings.filterwarnings("ignore")

class ARIMAModelService:
    """Service for ARIMA model forecasting."""
    def __init__(self, ticker, data_feature: str = 'close', period="5y", use_returns=True, use_tuning=False):
        self.ticker = ticker
        self.period = period
        self.data_feature = self.__validate_feature(data_feature)
        self.use_returns = use_returns
        self.use_tuning = use_tuning
        self.prices = None
        self.original_prices = None
        self.fitted_model = None
        self.optimal_order = None
        self.forecast_data = None



    def __fetch_data(self) -> pd.Series:
        df = ProcessData.get_data_arima(ticker=self.ticker, period=self.period)
        if df.empty:
            raise ValueError(f"No data for ticker {self.ticker} in provided date.")

        self.prices = df[self.data_feature]
        self.prices.index = pd.to_datetime(self.prices.index)

        self.prices = self.prices.asfreq('B')
        self.prices = self.prices.ffill()
        
        self.original_prices = self.prices.copy()

        return self.prices

    def __validate_feature(self, data_feature: str) -> str:
        allowed_features = ['open', 'close']
        feature_lower = data_feature.lower().strip()
        if feature_lower not in allowed_features:
            raise ValueError(f"Unsupported feature: {feature_lower}")
        return feature_lower.capitalize()
    
    def __check_stationarity(self, series: pd.Series) -> bool:
        """Check if the time series is stationary using the Augmented Dickey-Fuller test."""
        series = series.dropna()
        res = adfuller(series)
        return res[1] < 0.05 

    def __find_optimal_arima(self, max_p=3, max_d=2, max_q=3) -> Tuple[int, int, int]:
        """Find optimal ARIMA parameters using AIC criterion."""
        best_aic = np.inf
        best_order = (1, 1, 1)
        if self.use_tuning:
            for p in range(max_p + 1):
                for d in range(max_d + 1):
                    for q in range(max_q + 1):
                        try:
                            model = ARIMA(self.prices, order=(p, d, q))
                            fitted = model.fit()
                            if fitted.aic < best_aic:
                                best_aic = fitted.aic
                                best_order = (p, d, q)
                        except:
                            continue
        else:
            best_order = (1, 1, 1)
        model = ARIMA(self.prices, order=best_order)
        fitted = model.fit()
        self.optimal_order = best_order
        return best_order

    def __fit_model(self) -> ARIMA:
        """Fit ARIMA model with optimal parameters."""
        if self.optimal_order is None:
            self.__find_optimal_arima()

        self.fitted_model = ARIMA(self.prices, order=self.optimal_order).fit()
        return self.fitted_model

    def __generate_forecast(self, steps=30) -> pd.DataFrame:
        """Generate future forecasts."""

        forecast_obj = self.fitted_model.get_forecast(steps=steps)
        forecast_result = forecast_obj.predicted_mean
        conf_int = forecast_obj.conf_int()

        last_date = self.prices.index[-1]
        forecast_dates = pd.bdate_range(start=last_date + BDay(1), periods=steps)

        self.forecast_data = pd.DataFrame({
            'Forecast': forecast_result.values,
            'Lower_CI': conf_int.iloc[:, 0].values,
            'Upper_CI': conf_int.iloc[:, 1].values
        }, index=forecast_dates)

        return self.forecast_data

    def __evaluate_model(self, test_size=30) -> Dict[str, float]:
        """Evaluate model performance on test data."""
        if len(self.prices) <= test_size:
            return {'MAE': None, 'RMSE': None, 'MAPE': None, 'R2': None}

        train = self.prices[:-test_size]
        test = self.prices[-test_size:]

        model = ARIMA(train, order=self.optimal_order).fit()
        forecast_result = model.forecast(steps=test_size)

        if self.use_returns:
            last_train_price = self.original_prices.iloc[-test_size - 1]
            forecast_prices = [last_train_price]
            for ret in forecast_result:
                next_price = forecast_prices[-1] * np.exp(ret / 100)
                forecast_prices.append(next_price)
            forecast_result = forecast_prices[1:]
            true_prices = self.original_prices[-test_size:].values
        else:
            forecast_result = forecast_result
            true_prices = test.values

        forecast_result = np.array(forecast_result)
        true_prices = np.array(true_prices)
        min_len = min(len(true_prices), len(forecast_result))
        true_prices = true_prices[-min_len:]
        forecast_result = forecast_result[-min_len:]

        mae = mean_absolute_error(true_prices, forecast_result)
        mse = mean_squared_error(true_prices, forecast_result)
        rmse = np.sqrt(mse)
        mape = mean_absolute_percentage_error(true_prices, forecast_result)


        return {'MAE': mae, 'RMSE': rmse, 'MAPE': mape}

    def __plot_forecast(self, last_days=60):
        """Plot historical prices and forecast."""
        if self.forecast_data is None:
            return

        recent_prices = self.prices.tail(last_days)

        plt.figure(figsize=(12, 6))
        plt.plot(recent_prices.index, recent_prices.values, color='blue', label='Historic price', linewidth=2)
        plt.plot(self.forecast_data.index, self.forecast_data['Forecast'], color='red', linewidth=2, linestyle='--',
                 label='Forecast')
        plt.fill_between(self.forecast_data.index,
                         self.forecast_data['Lower_CI'],
                         self.forecast_data['Upper_CI'],
                         color='red', alpha=0.3, label='95% CI')

        plt.title(f'Prices and forecast {self.ticker}')
        plt.xlabel('Date')
        plt.ylabel('Price')
        plt.legend()
        plt.grid(alpha=0.3)
        plt.xticks(rotation=45)
        plt.tight_layout()
        plt.show()

    def predict(self, steps=30, test_size=30, last_days=60, max_p=3, max_d=2, max_q=3) -> List[Dict[str, any]]:
        """Main prediction method."""
        self.__fetch_data()
        
        if self.use_returns:
            self.prices = np.log(self.original_prices / self.original_prices.shift(1)).dropna() * 100
        

        optimal_parameters = self.__find_optimal_arima(max_p=max_p, max_d=max_d, max_q=max_q)

        self.__fit_model()

        metrics = self.__evaluate_model(test_size=test_size)

        forecast_df = self.__generate_forecast(steps=steps)
        
        if self.use_returns:
            last_price = self.original_prices.iloc[-1]
            cumulative_return = forecast_df['Forecast'].sum() / 100
            forecast_price = last_price * np.exp(cumulative_return)
            forecast_data = forecast_price
        else:
            forecast_data = forecast_df['Forecast'].iloc[-1]

        chart_data = self.original_prices.reset_index()
        chart_data.columns = ['Date', 'Price']
        chart_dict = {row['Date'].strftime('%Y-%m-%d'): float(row['Price']) for _, row in chart_data.iterrows()}
        chart_data = {
            "dates": list(chart_dict.keys()),
            "prices": list(chart_dict.values())
        }
        
        result = [
            {
                "accuracy": metrics,
                "future_price": [float(forecast_data)],
                "future_signals": None,
                "extra": {
                    "optimal_order": optimal_parameters,
                    "using_returns": self.use_returns
                },
                "chart_data": {
                    "prices": chart_data,
                    "forecast": float(forecast_data),
                }
            }
        ]
        return result


if __name__ == "__main__":
    service = ARIMAModelService(ticker="TSLA", data_feature="close", period="10y", use_returns=True, use_tuning=True)
    result = service.predict()
    print(result[0]['accuracy'])