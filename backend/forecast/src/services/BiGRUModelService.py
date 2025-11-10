import pandas as pd
import tensorflow as tf
import matplotlib.pyplot as plt
import numpy as np
import warnings

from typing import List, Dict
from keras.layers import GRU, Dense, Bidirectional
from keras.models import Sequential
from tensorflow.keras.layers import Input
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error, r2_score

from .process_data import ProcessData
from .IndicatorsService import IndicatorsService

warnings.filterwarnings("ignore")

class BiGRUModelService:
    """Service class for BiGRU model operations."""
    def __init__(self, ticker : str, data_feature : str = 'close', history_window_size=60,
                 batch_size=64,
                 hidden_neurons=128,
                 num_hidden_layers=2,
                 learning_rate=0.001,
                 iterations=20,
                 beta1=0.9,
                 beta2=0.999,
                 epsilon=1e-7):
        self.ticker = ticker
        self.data_feature = self.__validate_feature(data_feature)
        self.history_window_size = history_window_size
        self.batch_size = batch_size
        self.hidden_neurons = hidden_neurons
        self.num_hidden_layers = num_hidden_layers
        self.learning_rate = learning_rate
        self.iterations = iterations
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.indicators_service = IndicatorsService(ticker=self.ticker)
        self.all_indicators_data = self.indicators_service.all_indicators()

    def __validate_feature(self, data_feature: str) -> str:
        """Validate feature columns for the model."""
        mapping = {
            "close": "Close",
            "open": "Open"
        }
        key = data_feature.lower().strip()
        if key not in mapping:
            raise ValueError(f"Unsupported feature: {data_feature}")

        return mapping[key]

    def __create_model(self, input_shape, output_size=1) -> Sequential:
        """Method for creating a BiGRU model."""
        model = Sequential()
        model.add(Input(shape=(input_shape[0], input_shape[1])))
        for i in range(self.num_hidden_layers):
            return_sequences = (i != self.num_hidden_layers - 1)
            model.add(Bidirectional(GRU(self.hidden_neurons, activation='tanh', return_sequences=return_sequences)))
        model.add(Dense(output_size))
        return model

    def __compile_and_train_model(self, model, train_data, train_labels, val_data, val_labels) -> tf.keras.callbacks.History:
        """Method for compiling and training the BiGRU model."""
        optimizer = tf.keras.optimizers.Adam(learning_rate=self.learning_rate, beta_1=self.beta1, beta_2=self.beta2, epsilon=self.epsilon)
        model.compile(optimizer=optimizer, loss='mse', metrics=['mae'])

        history = model.fit(
            train_data, train_labels,
            validation_data=(val_data, val_labels),
            epochs=self.iterations,
            batch_size=self.batch_size,
            verbose=1,
        )

        return history

    def __evaluate_model(self, model, x_test, y_test, scaler) -> Dict[str, float]:
        """Method for evaluating the BiGRU model."""
        preds = model.predict(x_test)
        preds = scaler.inverse_transform(preds)
        y_true = scaler.inverse_transform(y_test.reshape(-1, 1))

        rmse = np.sqrt(mean_squared_error(y_true, preds))
        mae = mean_absolute_error(y_true, preds)
        mape = mean_absolute_percentage_error(y_true, preds)
        r2 = r2_score(y_true, preds)
        return {"RMSE": rmse, "MAE": mae}

    def __analyze_signals(self) -> Dict[str, str]:
        """Generate trading signals based on indicators."""
        latest = self.all_indicators_data.iloc[-1]
        signals = {}

        rsi = latest['RSI_14']
        signals['RSI'] = "Overbought" if rsi > 70 else "Oversold" if rsi < 30 else "Neutral"

        signals['MACD'] = "Bullish" if latest['MACD'] > 0 else "Bearish"

        close = self.all_indicators_data['Close'].iloc[-1]
        bb_upper = latest['BB_Upper_20']
        bb_lower = latest['BB_Lower_20']
        if close > bb_upper:
            signals['Bollinger_Bands'] = "Above Upper Band (Overbought)"
        elif close < bb_lower:
            signals['Bollinger_Bands'] = "Below Lower Band (Oversold)"
        else:
            signals['Bollinger_Bands'] = "Within Bands (Neutral)"

        sma20 = latest['SMA_20']
        sma50 = self.all_indicators_data['Close'].rolling(50).mean().iloc[-1]
        if close > sma20 > sma50:
            signals['Trend'] = "Strong Uptrend"
        elif close > sma20 and sma50 > sma20:
            signals['Trend'] = "Weak Uptrend"
        elif close < sma20 < sma50:
            signals['Trend'] = "Strong Downtrend"
        else:
            signals['Trend'] = "Weak Downtrend"

        return signals

    def __predict_future_prices(self, model, data, scaler, window_size) -> np.ndarray:
        """Method for predicting future prices using BiGRU model."""
        last_data = data[-window_size:]
        last_data_scaled = scaler.transform(last_data.reshape(-1, 1))
        x_input = last_data_scaled.reshape(1, window_size ,-1)
        predicted_prices_scaled = model.predict(x_input)

        predicted_prices = scaler.inverse_transform(predicted_prices_scaled)
        return predicted_prices.flatten()

    def __plot_training_predictions(self, model, x_train, y_train, x_test, y_test, scaler):
        """Plot training and testing predictions."""
        y_train_pred = model.predict(x_train)
        y_train_pred = scaler.inverse_transform(y_train_pred)
        y_train_true = scaler.inverse_transform(y_train.reshape(-1, 1))

        y_test_pred = model.predict(x_test)
        y_test_pred = scaler.inverse_transform(y_test_pred)
        y_test_true = scaler.inverse_transform(y_test.reshape(-1, 1))

        plt.figure(figsize=(12, 6))
        plt.plot(y_train_true, label='Trening - Rzeczywiste', color='blue')
        plt.plot(y_train_pred, label='Trening - Predykcja', color='red', linestyle='--')
        plt.plot(range(len(y_train_true), len(y_train_true)+len(y_test_true)),
                y_test_true, label='Test - Rzeczywiste', color='green')
        plt.plot(range(len(y_train_true), len(y_train_true)+len(y_test_true)),
                y_test_pred, label='Test - Predykcja', color='orange', linestyle='--')

        plt.title(f'Wydajność modelu BiGRU')
        plt.xlabel('Czas (próbki)')
        plt.ylabel('Cena')
        plt.legend()
        plt.grid(alpha=0.3)
        plt.tight_layout()
        plt.show()


    def predict(self) -> List[Dict[str, any]]:
        """Main method to execute the BiGRU model prediction workflow."""
        dpr = ProcessData()
        data = dpr.get_data(ticker=self.ticker, data_feature=self.data_feature)
        x_train, x_test, y_train, y_test, scaler = dpr.prepare_data(data, model='bigru')
        model = self.__create_model(input_shape=(x_train.shape[1], x_train.shape[2]), output_size=1)
        self.__compile_and_train_model(model, x_train, y_train, x_test, y_test)
        next_day_price = self.__predict_future_prices(model, data, scaler, window_size=self.history_window_size)
        metrics = self.__evaluate_model(model, x_test, y_test, scaler)
        signals = self.__analyze_signals()
        last_date = pd.Timestamp.today()
        n = data.shape[0]
        dates = pd.bdate_range(end=last_date, periods=n).strftime('%Y-%m-%d').tolist()
        chart_data = {
            "dates": dates,
            "prices": [float(x) for x in data.flatten()]
        }
        forecast_data = float(next_day_price[0])
        metrics = {k: float(v) for k, v in metrics.items()}
        future_price = [float(x) for x in next_day_price]

        result = [
            {
                "accuracy": metrics,
                "future_price": future_price,
                "future_signals": signals,
                "extra": None,
                "chart_data" : {
                    "prices" : chart_data,
                    "forecast" : forecast_data,
                }
            }
        ]
        return result

