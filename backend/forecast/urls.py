from django.urls import path
from .views import (BiGRUForecastView,
                    BiGRUForecastStatusView,
                    LinearRegressionView,
                    LinearRegressionStatusView,
                    BiLSTMForecastView,
                    BiLSTMForecastStatusView,
                    ARIMAModelStatusView,
                    ARIMAModelView,
                    IndicatorStatusView,
                    IndicatorView,
                    TickerDataForIndicatorsStatusView,
                    TickerDataForIndicatorsView,
                    CNNModelView,
                    CNNModelStatusView,
                    SARIMAModelView,
                    SARIMAModelStatusView,
                    CacheManagementView,
                    InvailidateCacheView,
                    StockNewsStatusView,
                    StockNewsView,
                    StockMarketInfoView,
                    StockMarketInfoStatusView,
                    LogisticRegressionStatusView,
                    LogisticRegressionView,
)
app_name='forecast'

urlpatterns = [
    path('bigru/status/<str:task_id>/', BiGRUForecastStatusView.as_view(), name='bigru-forecast-status'),
    path('bigru/<str:ticker>/<str:data_feature>/', BiGRUForecastView.as_view(), name='bigru-forecast'),

    path('indicators/data/<str:ticker>/', TickerDataForIndicatorsView.as_view(), name='indicators-data'),
    path('indicators/data/status/<str:task_id>/', TickerDataForIndicatorsStatusView.as_view(),name='indicators-status-data'),

    path('indicators/status/<str:task_id>/', IndicatorStatusView.as_view(), name='indicator-status'),
    path('indicators/<str:ticker>/<str:indicator>/', IndicatorView.as_view(), name='indicator'),

    path('linear_regression/status/<str:task_id>/', LinearRegressionStatusView.as_view(), name='linear-regression-forecast-status'),
    path('linear_regression/<str:ticker>/<str:data_feature>/', LinearRegressionView.as_view(),
         name='linear-regression-forecast'),

    path('logistic_regression/status/<str:task_id>/', LogisticRegressionStatusView.as_view(), name='logistic-regression-forecast-status'),
    path('logistic_regression/<str:ticker>/<str:period>/', LogisticRegressionView.as_view(),
         name='logistic-regression-forecast'),

    path('bilstm/status/<str:task_id>/', BiLSTMForecastStatusView.as_view(), name='bilstm-forecast-status'),
    path('bilstm/<str:ticker>/<str:data_feature>/', BiLSTMForecastView.as_view(), name='bilstm-forecast'),

    path('arima/status/<str:task_id>/', ARIMAModelStatusView.as_view(), name='arima-forecast-status'),
    path('arima/<str:ticker>/<str:data_feature>/', ARIMAModelView.as_view(), name='arima-forecast'),

    path('sarima/status/<str:task_id>/', SARIMAModelStatusView.as_view(), name='sarima-forecast-status'),
    path('sarima/<str:ticker>/<str:data_feature>/', SARIMAModelView.as_view(), name='sarima-forecast'),

    path('cnn/status/<str:task_id>/', CNNModelStatusView.as_view(), name='cnn-forecast-status'),
    path('cnn/', CNNModelView.as_view(), name='cnn-forecast'),

    path('news/status/<str:task_id>/', StockNewsStatusView.as_view(), name='stock-news-status-view'),
    path('news/<str:ticker>/', StockNewsView.as_view(), name='stock-news'),

    path('market/status/<str:task_id>/', StockMarketInfoStatusView.as_view(), name='stock-news-status-view'),
    path('market/<str:ticker>/', StockMarketInfoView.as_view(), name='stock-news'),


    path('cache/manage/', CacheManagementView.as_view(), name='cache-manage'),
    path('cache/invalidate/', InvailidateCacheView.as_view(), name='cache-invalidate'),
]