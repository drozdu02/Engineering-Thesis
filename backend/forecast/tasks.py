from celery import shared_task
import os

from .src.services.BiGRUModelService import BiGRUModelService
from .src.services.LinearRegressionModelService import LinearRegressionModelService
from .src.services.BiLSTMModelService import BiLSTMModelService
from .src.services.ARIMAModelService import ARIMAModelService
from .src.services.IndicatorsService import IndicatorsService
from .src.services.CNNClassificationChartService import CNNClassificationChartService
from .src.services.SARIMAModelService import SARIMAModelService
from .src.services.StockInformationService import StockInformationService
from .src.services.LogisticRegressionService import LogisticRegressionService

@shared_task
def predict_bigru(ticker : str, data_feature : str):
    service = BiGRUModelService(ticker=ticker, data_feature=data_feature)
    return service.predict()

@shared_task
def predict_linear_regression(ticker: str, data_feature : str):
    service = LinearRegressionModelService(ticker=ticker, data_feature=data_feature)
    return service.predict()

@shared_task
def predict_logistic_regression(ticker: str, period: str = '2y'):
    service = LogisticRegressionService(ticker=ticker, period=period)
    return service.predict(use_tuning=True)

@shared_task
def predict_bilstm(ticker: str, data_feature : str):
    service = BiLSTMModelService(ticker=ticker, data_feature=data_feature)
    return service.predict()

@shared_task
def predict_arima(ticker : str, data_feature : str):
    service = ARIMAModelService(ticker=ticker, data_feature=data_feature)
    return service.predict(steps=1, test_size=30, last_days=90, max_p=3, max_q=3)

@shared_task
def predict_sarima(ticker : str, data_feature : str):
    service = SARIMAModelService(ticker=ticker, data_feature=data_feature)
    return service.predict(steps=1)


@shared_task
def indicator_data(ticker: str, indicator : str):
    service = IndicatorsService(ticker=ticker)
    return service.indicators(indicator=indicator)

@shared_task
def ticker_data(ticker: str):
    try:
        service = IndicatorsService(ticker=ticker)
        return service.get_data()
    except Exception as e:
        return {"error": str(e)}


@shared_task
def stock_news(ticker : str):
    try:
        service = StockInformationService(ticker=ticker)
        return service.get_news_data()
    except Exception as e:
        return {"error" : str(e)}


@shared_task
def market_status(ticker : str):
    try:
        service = StockInformationService(ticker=ticker)
        return service.get_market_status_data()

    except Exception as e:
        return {"error" : str(e)}



@shared_task
def predict_image(image_path):
    try:
        service = CNNClassificationChartService()
        result = service.predict_with_saved_model(image_path)
        return result
    finally:
        if os.path.exists(image_path):
            os.remove(image_path)