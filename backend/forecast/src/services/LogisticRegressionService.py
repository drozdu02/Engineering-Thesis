import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import yfinance as yf
import warnings

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.preprocessing import StandardScaler

from typing import Tuple, Dict, Optional
from .process_data import ProcessData
# from process_data import ProcessData

warnings.filterwarnings("ignore")  

class LogisticRegressionService:
    """Service for Logistic Regression forecasting."""
    def __init__(self, ticker: str, period: str = '2y'):
        self.ticker = ticker
        self.period = period
        self.features = ['Open', 'High', 'Low', 'Close', 'Volume', 'Previous Close']

        self.model: Optional[LogisticRegression] = None
        self.scaler = StandardScaler()
        self.best_params: Optional[Dict] = None

        self.data = self.__load_and_prepare_data()

    def __load_and_prepare_data(self) -> pd.DataFrame:
        """Load and prepare data for Logistic Regression."""
        data = ProcessData.get_data_logistic_regression(
            ticker=self.ticker, period=self.period
        )
        if data is None or data.empty:
            raise ValueError(f"Cannot download data for {self.ticker}.")

        data = self.__convert_data_for_logistic_regression(data)

        if len(data) < 50:
            raise ValueError("Data is too short for forecast.")

        return data

    def __convert_data_for_logistic_regression(self, data: pd.DataFrame) -> pd.DataFrame:
        """Convert raw data to format suitable for Logistic Regression."""
        df = data.copy()
        df = df.sort_index()

        close_series = df['Close']
        if isinstance(close_series, pd.DataFrame):
            close_series = close_series.iloc[:, 0]

        prev_series = close_series.shift(1)

        close_series, prev_series = close_series.align(prev_series, axis=0)

        df['Previous Close'] = prev_series
        df['Trend'] = np.where(close_series > prev_series, 1, 0)

        df = df.dropna()

        missing_features = [f for f in self.features if f not in df.columns]
        if missing_features:
            raise ValueError(f"Missing data columns: {missing_features}")

        return df

    def split_data(
        self, test_size: float = 0.2, random_state: int = 42
    ) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.DataFrame, pd.Series]:
        """Split data into training and testing sets."""
        X, y = self.data[self.features].copy(), self.data['Trend'].copy()
        X, y = X.align(y, join='inner', axis=0)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state
        )

        return X_train, X_test, y_train, y_test, X, y

    def hyperparameter_tuning(self, cv: int = 3, n_jobs: int = -1) -> Dict:
        """Perform hyperparameter tuning using GridSearchCV."""
        X_train, _, y_train, _, _, _ = self.split_data()

        X_train_scaled = self.scaler.fit_transform(X_train)

        param_grid = [
            {
                "penalty": ["l1", "l2"],
                "C": np.logspace(-4, 4, 10),
                "solver": ["liblinear", "saga"],
                "max_iter": [100, 1000, 2500],
            }
        ]

        model = LogisticRegression(random_state=42)
        clf = GridSearchCV(
            estimator=model,
            param_grid=param_grid,
            cv=cv,
            verbose=1,
            n_jobs=n_jobs
        )

        clf.fit(X_train_scaled, y_train)
        best_params = clf.best_estimator_.get_params()

        self.best_params = {
            "C": best_params['C'],
            "max_iter": best_params['max_iter'],
            "penalty": best_params['penalty'],
            "solver": best_params['solver'],
        }

        return self.best_params

    def create_model(self, use_tuning: bool = True) -> Tuple[LogisticRegression, np.ndarray, float]:
        """Create and train the Logistic Regression model."""
        if use_tuning and self.best_params is None:
            parameters = self.hyperparameter_tuning()
        elif use_tuning:
            parameters = self.best_params
        else:
            parameters = {
                "C": 1.0,
                "max_iter": 1000,
                "penalty": "l2",
                "solver": "liblinear",
            }

        X_train, X_test, y_train, y_test, _, _ = self.split_data()

        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)

        model = LogisticRegression(
            C=parameters['C'],
            max_iter=parameters['max_iter'],
            penalty=parameters['penalty'],
            solver=parameters['solver'],
            random_state=42
        )

        model.fit(X_train_scaled, y_train)
        y_pred = model.predict(X_test_scaled)
        accuracy = accuracy_score(y_test, y_pred) * 100

        self.model = model

        return model, y_pred, accuracy

    def future_vector(self) -> pd.DataFrame:
        """Prepare future data vector for prediction."""
        if self.data is None or self.data.empty:
            raise ValueError("No data for prediction.")

        last_row = self.data.iloc[-1]
        future_vector = last_row[self.features].values.reshape(1, -1)
        return pd.DataFrame(data=future_vector, columns=self.features)

    def predict(self, use_tuning: bool = True) -> Dict:
        if self.model is None:
            self.create_model(use_tuning=use_tuning)

        future_data = self.future_vector()
        future_data_scaled = self.scaler.transform(future_data)

        prediction = int(self.model.predict(future_data_scaled)[0])
        probabilities = self.model.predict_proba(future_data_scaled)[0]

        return {
            "prediction": prediction,
            "probabilities": probabilities.tolist(),
        }


    def plot_confusion_matrix(self) -> plt.Figure:
        """Plot the confusion matrix for the model's predictions."""
        if self.model is None:
            raise ValueError("Model has not been trained yet.")

        _, X_test, _, y_test, _, _ = self.split_data()
        X_test_scaled = self.scaler.transform(X_test)
        y_pred = self.model.predict(X_test_scaled)

        cm = confusion_matrix(y_test, y_pred)

        fig, ax = plt.subplots(figsize=(8, 6))
        im = ax.imshow(cm, interpolation='nearest', cmap=plt.cm.Blues)
        ax.figure.colorbar(im, ax=ax)

        ax.set(xticks=np.arange(cm.shape[1]),
               yticks=np.arange(cm.shape[0]),
               xticklabels=['Spadek', 'Wzrost'],
               yticklabels=['Spadek', 'Wzrost'],
               title='Macierz pomyłek',
               ylabel='Rzeczywista klasa',
               xlabel='Przewidziana klasa')

        thresh = cm.max() / 2.
        for i in range(cm.shape[0]):
            for j in range(cm.shape[1]):
                ax.text(j, i, format(cm[i, j], 'd'),
                       ha="center", va="center",
                       color="white" if cm[i, j] > thresh else "black")

        fig.tight_layout()
        return fig

    def get_model_info(self) -> Dict:
        """Retrieve model information and performance metrics."""
        if self.model is None:
            return {"status": "Model has not been trained yet."}

        X_train, X_test, _, y_test, _, _ = self.split_data()
        X_test_scaled = self.scaler.transform(X_test)
        y_pred = self.model.predict(X_test_scaled)

        return {
            "ticker": self.ticker,
            "period": self.period,
            "features": self.features,
            "data_size": len(self.data),
            "train_size": len(X_train),
            "test_size": len(X_test),
            "accuracy": accuracy_score(y_test, y_pred),
            "parameters": self.best_params if self.best_params else "Default",
            "coefficients": dict(zip(self.features, self.model.coef_[0])),
            "intercept": self.model.intercept_[0],
            "classification_report": classification_report(y_test, y_pred, output_dict=True)
        }

if __name__ == "__main__":
    service = LogisticRegressionService(ticker="AAPL")
    prediction = service.predict(use_tuning=True)
    print("Prediction:", prediction)
    print(service.get_model_info())