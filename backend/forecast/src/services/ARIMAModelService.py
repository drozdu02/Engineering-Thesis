import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import warnings

from statsmodels.tsa.arima.model import ARIMA
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error
from pandas.tseries.offsets import BDay

from .process_data import ProcessData
warnings.filterwarnings("ignore")

class ARIMAModelService:
    def __init__(self, ticker, data_feature : str = 'close', period="2y"):
        self.ticker = ticker
        self.period = period
        self.data_feature = self.__validate_feature(data_feature)
        self.prices = None
        self.fitted_model = None
        self.optimal_order = None
        self.forecast_data = None

    def __fetch_data(self):
        df = ProcessData.get_data_arima(ticker=self.ticker, period=self.period)
        if df.empty:
            raise ValueError(f"No data for ticker {self.ticker} in provided date.")

        self.prices = df[self.data_feature]
        self.prices.index = pd.to_datetime(self.prices.index)

        self.prices = self.prices.asfreq('B')
        self.prices = self.prices.ffill()
        return self.prices

    def __validate_feature(self, data_feature : str):
        allowed_features = ['open', 'close']
        feature_lower = data_feature.lower().strip()
        if feature_lower not in allowed_features:
            raise ValueError(f"Unsupported feature: {feature_lower}")
        return feature_lower.capitalize()


    def __find_optimal_arima(self, max_p=3, max_q=3):
        best_aic = np.inf
        best_order = (1, 1, 1)
        for p in range(max_p + 1):
            for q in range(max_q + 1):
                try:
                    model = ARIMA(self.prices, order=(p, 1, q))
                    fitted = model.fit()
                    if fitted.aic < best_aic:
                        best_aic = fitted.aic
                        best_order = (p, 1, q)
                except:
                    continue
        self.optimal_order = best_order
        return best_order

    def __fit_model(self):
        if self.optimal_order is None:
            self.__find_optimal_arima()
        self.fitted_model = ARIMA(self.prices, order=self.optimal_order).fit()
        return self.fitted_model

    def __generate_forecast(self, steps=30):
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

    def __evaluate_model(self, test_size=30):
        if len(self.prices) <= test_size:
            print("No data for model evaluation.")
            return

        train = self.prices[:-test_size]
        test = self.prices[-test_size:]

        model = ARIMA(train, order=self.optimal_order).fit()
        forecast_result = model.forecast(steps=test_size)

        mae = mean_absolute_error(test, forecast_result)
        mse = mean_squared_error(test, forecast_result)
        rmse = np.sqrt(mse)
        mape = mean_absolute_percentage_error(test, forecast_result)


        # y_true = np.array(test).flatten()
        # y_pred = np.array(forecast_result).flatten()
        # x = np.array(test.index)

        # fig, ax = plt.subplots(figsize=(12, 6))
        # ax.plot(x, y_true, label='Rzeczywiste wartości',
        #         linewidth=2, color='blue', marker='o', markersize=4)
        # ax.plot(x, y_pred, label='Predykcje modelu',
        #         linestyle='--', color='red', linewidth=2, marker='s', markersize=4)

        # ax.set_title(
        #     f'Wydajność modelu ARIMA',
        #     fontsize=13, fontweight='bold'
        # )
        # ax.set_xlabel('Data', fontsize=11)
        # ax.set_ylabel('Cena', fontsize=11)
        # ax.legend(loc='best', fontsize=10)
        # ax.grid(alpha=0.3)
        # plt.xticks(rotation=45)
        # plt.tight_layout()
        # plt.show()

        return {'MAE': mae, 'RMSE': rmse, 'MAPE': mape}

    def __plot_forecast(self, last_days=60):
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

    def predict(self, steps=30, test_size=30, last_days=60, max_p=3, max_q=3):
        self.__fetch_data()

        optimal_parameters = self.__find_optimal_arima(max_p=max_p, max_q=max_q)

        self.__fit_model()

        metrics = self.__evaluate_model(test_size=test_size)

        forecast_df = self.__generate_forecast(steps=steps)

        forecast_data = forecast_df['Forecast'].iloc[-1]

        chart_data = self.prices.reset_index()
        chart_data.columns = ['Date', 'Price']
        chart_data = {row['Date'].strftime('%Y-%m-%d'): float(row['Price']) for _, row in chart_data.iterrows()}
        chart_data = {
            "dates" : list(chart_data.keys()),
            "prices" : list(chart_data.values())
        }
        return [
            {
                "accuracy": {
                    "MAE": metrics['MAE'],
                    "RMSE": metrics['RMSE'],
                    "MAPE": metrics['MAPE']
                },
                "future_price": [forecast_data],
                "future_signals": None,
                "extra": {
                    "optimal_order": optimal_parameters
                },
                "chart_data" : {
                    "prices" : chart_data,
                    "forecast" : forecast_data,
                }
            }
        ]

if __name__ == '__main__':
    service = ARIMAModelService(ticker="AAPL", data_feature='Close')
    prediction = service.predict()
    print(prediction)



