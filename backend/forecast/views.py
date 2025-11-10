from celery.result import AsyncResult
from django.http import JsonResponse
from django.core.cache import cache
from django_redis import get_redis_connection
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from concurrent.futures import ThreadPoolExecutor
from .tasks import (predict_bigru,
                    predict_linear_regression,
                    predict_bilstm,
                    predict_arima,
                    indicator_data,
                    ticker_data,
                    predict_image,
                    predict_sarima,
                    stock_news,
                    market_status,
                    )
import logging
import tempfile
import json
import hashlib

CACHE_TIMEOUT = 60 * 30
executor = ThreadPoolExecutor(max_workers=1)
logger = logging.getLogger(__name__)

def generate_cache_key(prefix : str, **kwargs) -> str:
    """Generates a cache key based on the prefix and arguments."""
    sorted_params = json.dumps(kwargs, sort_keys=True)
    hash_object = hashlib.md5(sorted_params.encode())
    return f"{prefix}:{hash_object.hexdigest()}"



class BiGRUForecastView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, ticker: str, data_feature : str):
        cache_key = generate_cache_key('bigru', ticker=ticker, data_feature=data_feature)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for bigru : {ticker}, {data_feature} " )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)
        task = predict_bigru.delay(ticker=ticker, data_feature=data_feature)

        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            logger.info(f"Task {task.id} submitted for bigru : {ticker}, {data_feature}")
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id,
                "cached" : False,
            }, status=status.HTTP_202_ACCEPTED)
        return JsonResponse({"message": "Something went wrong. Please try again."}, status=status.HTTP_400_BAD_REQUEST)


class BiGRUForecastStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']
    def get(self, request, task_id : str):
        result_cache_key = f"result:bigru:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)


class BiLSTMForecastView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str, data_feature : str):
        task = predict_bilstm.delay(ticker, data_feature)
        if task is not None:
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id,
            })
        return JsonResponse({"message": "Something went wrong. Please try again."}, status=status.HTTP_400_BAD_REQUEST)

class BiLSTMForecastStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']
    def get(self, request, task_id : str):
        task_result = AsyncResult(task_id)
        if task_result.state == 'SUCCESS':
            return JsonResponse({
                'status' : task_result.state,
                'result' : task_result.result
            })
        else:
            return JsonResponse(
                {
                    'status' : task_result.state,
                    'result' : task_result.result
                }
            )


class LinearRegressionView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str, data_feature : str):
        cache_key = generate_cache_key('linear_regression', ticker=ticker, data_feature=data_feature)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returning cached result for linear regression : {ticker}, {data_feature}")
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)

        task = predict_linear_regression.delay(ticker, data_feature)
        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            }, status=status.HTTP_200_OK)
        return JsonResponse({"message": "Something went wrong. Please try again"}, status=status.HTTP_400_BAD_REQUEST)

class LinearRegressionStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']
    def get(self, request, task_id : str):
        result_cache_key = f"result:linear_regression:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)



class LogisticRegressionView(APIView):
    def post(self, request, ticker : str):
        cache_key = generate_cache_key('logistic_regression', ticker=ticker)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for logistic regression : {ticker} " )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)

        task = predict_linear_regression.delay(ticker)
        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            })
        return JsonResponse(
            {
                "message": "Something went wrong. Please try again."
             }, status=status.HTTP_400_BAD_REQUEST)

class LogisticRegressionStatusView(APIView):
    def get(self, request, task_id: str):
        result_cache_key = f"result:logistic_regression:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)

class ARIMAModelView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str, data_feature : str):
        cache_key = generate_cache_key('arima', ticker=ticker, data_feature=data_feature)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for arima : {ticker}, {data_feature} " )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)

        task = predict_arima.delay(ticker, data_feature)
        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            })
        return JsonResponse(
            {
                "message": "Something went wrong. Please try again."
             }, status=status.HTTP_400_BAD_REQUEST)

class ARIMAModelStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']
    def get(self, request, task_id: str):
        result_cache_key = f"result:arima:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)


class SARIMAModelView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str, data_feature : str):
        cache_key = generate_cache_key('sarima', ticker=ticker, data_feature=data_feature)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for sarima : {ticker}, {data_feature} " )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)
        task = predict_sarima.delay(ticker, data_feature)
        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            })
        return JsonResponse(
            {
                "message": "Something went wrong. Please try again."
             }, status=status.HTTP_400_BAD_REQUEST)

class SARIMAModelStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']
    def get(self, request, task_id: str):
        result_cache_key = f"result:sarima:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)


class CNNModelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            image_file = request.FILES.get('image')
            if not image_file:
                return JsonResponse(
                    {"error": "No image provided"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if not image_file.content_type.startswith('image/'):
                return JsonResponse(
                    {"error": "File must be an image"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if image_file.size > 10 * 1024 * 1024:
                return JsonResponse(
                    {"error": "File size too large (max 10MB)"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            image_content = image_file.read()
            image_hash = hashlib.md5(image_content).hexdigest()
            cache_key = f"cnn_image:{image_hash}"
            cached_result = cache.get(cache_key)
            if cached_result:
                logger.info(f"Returning cached result for image with hash: {image_hash}")
                return JsonResponse({
                    "message": "Returning cached result",
                    "task_id": cached_result['task_id'],
                    "cached": True,
                }, status=status.HTTP_200_OK)

            image_file.seek(0)

            with tempfile.NamedTemporaryFile(delete=False, suffix='.png') as tmp:
                for chunk in image_file.chunks():
                    tmp.write(chunk)
                temp_path = tmp.name

            task = predict_image.delay(temp_path)

            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)

            logger.info(f"Task {task.id} submitted for image analysis")

            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error in CNNModelView.post: {e}")
            return JsonResponse(
                {"error": "Internal server error"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )



class CNNModelStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        try:
            result_cache_key = f"result:cnn:{task_id}"
            cached_result = cache.get(result_cache_key)
            if cached_result:
                logger.info(f"Returning cached result for task : {task_id}")
                return JsonResponse(cached_result)

            task_result = AsyncResult(task_id)

            response_data = {
                'status': task_result.state,
                'task_id': task_id
            }

            if task_result.state == 'SUCCESS':
                response_data['result'] = task_result.result
                cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
            elif task_result.state == 'FAILURE':
                response_data['error'] = "Task failed during processing"
                logger.error(f"Task {task_id} failed: {task_result.result}")
            else:
                response_data['result'] = None

            return JsonResponse(response_data)

        except Exception as e:
            logger.error(f"Error checking task {task_id}: {e}")
            return JsonResponse({
                'status': 'FAILURE',
                'error': 'Error checking task status',
                'task_id': task_id
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



class IndicatorView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str, indicator : str):
        cache_key = generate_cache_key('indicator', ticker=ticker, indicator=indicator)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for indicator : {ticker}, {indicator} " )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)

        task = indicator_data.delay(ticker, indicator)

        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            }, status=status.HTTP_200_OK)
        return JsonResponse({
            "message": "Something went wrong. Please try again."
        }, status=status.HTTP_400_BAD_REQUEST)


class IndicatorStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        result_cache_key = f"result:indicator:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
                'status': task_result.state,
                'task_id': task_id
            }

        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)

        return JsonResponse(response_data)

class TickerDataForIndicatorsView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str):
        cache_key = generate_cache_key('ticker', ticker=ticker)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for ticker data : {ticker} " )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)
        task = ticker_data.delay(ticker)
        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id
            }, status=status.HTTP_200_OK)
        return JsonResponse({
            "message": "Something went wrong. Please try again."
        }, status=status.HTTP_400_BAD_REQUEST)


class TickerDataForIndicatorsStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id: str):
        result_cache_key = f"result:ticker:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)
        response_data = {
                'status': 'PENDING',
                'task_id': task_id,
                'result': None
            }
        task_result = AsyncResult(task_id)
        if task_result.state == 'SUCCESS':
                response_data['result'] = task_result.result
                cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)

        elif task_result.state == 'FAILURE':
            return JsonResponse({
                "status": task_result.state,
                "error": str(task_result.result)
            }, status=status.HTTP_200_OK)

        else:
            return JsonResponse({
                "status": task_result.state,
                "result": None
            })


class StockNewsView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str):
        cache_key = generate_cache_key('news', ticker=ticker)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for stock news : {ticker}" )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)
        task = stock_news.delay(ticker=ticker)

        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            logger.info(f"Task {task.id} submitted for stock news : {ticker}")
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id,
                "cached" : False,
            }, status=status.HTTP_202_ACCEPTED)
        return JsonResponse({"message": "Something went wrong. Please try again."}, status=status.HTTP_400_BAD_REQUEST)

class StockNewsStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']

    def get(self, request, task_id : str):
        result_cache_key = f"result:news:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)


class StockMarketInfoView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, ticker : str):
        cache_key = generate_cache_key('market', ticker=ticker)
        cached_result = cache.get(cache_key)
        if cached_result:
            logger.info(f"Returnig cached result for market status : {ticker}" )
            return JsonResponse({
                "message": "Returning cached result",
                "task_id" : cached_result['task_id'],
                "cached" : True,
            }, status=status.HTTP_200_OK)
        task = market_status.delay(ticker=ticker)

        if task is not None:
            cache.set(cache_key, {'task_id': task.id}, timeout=CACHE_TIMEOUT)
            logger.info(f"Task {task.id} submitted for market status : {ticker}")
            return JsonResponse({
                "message": "Task submitted successfully",
                "task_id": task.id,
                "cached" : False,
            }, status=status.HTTP_202_ACCEPTED)
        return JsonResponse({"message": "Something went wrong. Please try again."}, status=status.HTTP_400_BAD_REQUEST)

class StockMarketInfoStatusView(APIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'options']

    def get(self, request, task_id : str):
        result_cache_key = f"result:market:{task_id}"
        cached_result = cache.get(result_cache_key)
        if cached_result:
            logger.info(f"Returning cached result for task : {task_id}")
            return JsonResponse(cached_result)

        task_result = AsyncResult(task_id)
        response_data = {
            'status': task_result.state
        }
        if task_result.state == 'SUCCESS':
            response_data['result'] = task_result.result
            cache.set(result_cache_key, response_data, timeout=CACHE_TIMEOUT)
        return JsonResponse(response_data)



class CacheManagementView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        cache_key = request.data.get('cache_key')
        cache_pattern = request.data.get('pattern')

        if cache_key:
            cache.delete(cache_key)
            return JsonResponse({"message": f"Cache key {cache_key} deleted."}, status=status.HTTP_200_OK)
        elif cache_pattern:
            deleted_count = cache.delete_pattern(cache_pattern)
            return JsonResponse({"message": f"Deleted {deleted_count} cache entries matching pattern {cache_pattern}."}, status=status.HTTP_200_OK)
        else:
            return JsonResponse({"error": "Please provide either 'cache_key' or 'pattern' in the request body."}, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        try:
            redis_connection = get_redis_connection("default")
            keys = redis_connection.keys('*')

            stats = {
                "total_keys": len(keys),
                "cache_timeout" : CACHE_TIMEOUT,
            }
            return JsonResponse(stats, status=status.HTTP_200_OK)
        except ImportError:
            return JsonResponse({
                "error": "django-redis required for cache statistics"
            }, status=status.HTTP_501_NOT_IMPLEMENTED)


class InvailidateCacheView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ticker = request.data.get('ticker')
        model = request.data.get('model')

        if not ticker:
            return JsonResponse({"error": "Please provide 'ticker' in the request body."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            redis_connetion = get_redis_connection("default")

            if model:
                pattern = f"*{model}*{ticker}*"
            else:
                pattern = f"*{ticker}*"

            keys = redis_connetion.keys(pattern)
            deleted = 0

            for key in keys:
                cache.delete(key)
                deleted += 1
            return JsonResponse({"message": f"Deleted {deleted} cache entries matching pattern {pattern}."}, status=status.HTTP_200_OK)
        except ImportError:
            return JsonResponse({
                "error": "django-redis required for cache invalidation"
            }, status=status.HTTP_501_NOT_IMPLEMENTED)