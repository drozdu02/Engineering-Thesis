from statsmodels.tsa.statespace.sarimax import SARIMAX
from statsmodels.tsa.stattools import adfuller
from statsmodels.tsa.stattools import acf, pacf
import pandas as pd
import matplotlib.pyplot as plt

from .process_data import ProcessData

class SARIMAModelService:
    def __init__(self, ticker: str, data_feature: str = 'close'):
        self.ticker = ticker
        self.order = (1, 1, 1)
        self.seasonal_order = (0, 0, 0, 0)
        self.data_feature = self.__validate_feature(data_feature)
        self.data = ProcessData().get_data_sarima(ticker=self.ticker)
        self.model = self.__train_sarima()

    def __validate_feature(self, data_feature: str):
        allowed_features = ['open', 'close']
        feature_lower = data_feature.lower().strip()
        if feature_lower not in allowed_features:
            raise ValueError(f"Unsupported feature: {feature_lower}")
        return feature_lower.capitalize()

    def __check_stationarity(self, series: pd.Series) -> str:
        series = series.dropna()
        res = adfuller(series)
        print(f"ADF Statistic: {res[0]}, p-value: {res[1]}")
        return 'Stationary' if res[1] < 0.05 else 'Non-Stationary'

    def __stationarize_data(self, data: pd.DataFrame) -> pd.DataFrame:
        series_col = self.data_feature
        if self.__check_stationarity(data[series_col]) == 'Non-Stationary':
            data[f'{series_col}_diff_1'] = data[series_col].diff()
            data = data.dropna()
        if self.__check_stationarity(data[f'{series_col}_diff_1']) != 'Stationary':
            raise ValueError("Data could not be stationarized.")
        return data

    def __sarima_data(self) -> pd.DataFrame:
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

    def __train_sarima(self, order=None, seasonal_order=None):
        if order is None:
            order = self.order
        if seasonal_order is None:
            seasonal_order = self.seasonal_order
        sarima_data = self.__sarima_data()
        model = SARIMAX(sarima_data[f'{self.data_feature}_diff_1'], order=order, seasonal_order=seasonal_order)
        return model.fit(disp=False)

    def __forecast_sarima(self, model_fit, steps=4) -> list[float]:
        last_price = self.data[self.data_feature].iloc[-1]
        forecast_diffs = model_fit.forecast(steps=steps)
        forecast_prices = []
        for diff in forecast_diffs:
            last_price += diff
            forecast_prices.append(float(last_price))
        return forecast_prices

    def __plot_training_performance(self):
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
        ax.plot(dates, original_prices, label='Rzeczywiste ceny',
                color='blue', linewidth=2)
        ax.plot(dates, fitted_prices, label='Predykcje modelu (fitted)',
                color='red', linestyle='--', linewidth=2)
        ax.set_title(f'Wydajność modelu SARIMA',
                    fontsize=13, fontweight='bold')
        ax.set_xlabel('Data', fontsize=11)
        ax.set_ylabel('Cena', fontsize=11)
        ax.legend(loc='best')
        ax.grid(alpha=0.3)
        plt.xticks(rotation=45)
        plt.tight_layout()
        plt.show()

    def predict(self, steps=1):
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



if __name__ == "__main__":
    service = SARIMAModelService('AAPL')
    prediction = service.predict(steps=1)
    print(prediction)