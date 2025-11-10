import yfinance as yf
from datetime import datetime, timedelta
from curl_cffi import requests

class StockInformationService:
    """Service to get sotck indicators."""
    def __init__(self, ticker : str, years : int = None):
        self.ticker = ticker
        self.years = years
        self.session = requests.Session(impersonate="chrome")



    def __get_data(self):
            """Get Ticker object."""
            data = yf.Ticker(ticker=self.ticker, session=self.session)
            return data


    def __get_news(self):
        """Get news for a specific ticker."""
        data = self.__get_data()
        news = data.news
        return news

    def __get_market_cap(self):
        """Get market capitalization for a specific ticker."""
        data = self.__get_data()
        return data.fast_info.market_cap

    def __get_last_price(self):
        """Get last price for a specific ticker."""
        data = self.__get_data()
        return data.fast_info.last_price

    def __get_last_volume(self):
        """Get last volume for a specific ticker."""
        data = self.__get_data()
        return data.fast_info.last_volume

    def __get_previous_close(self):
        """Get previous close for a specific ticker."""
        data = self.__get_data()
        return data.info['previousClose']

    def __price_change_percent(self):
        """Calculate price change percent."""
        last_price = self.__get_last_price()
        previous_close = self.__get_previous_close()
        change_percent = ((last_price - previous_close) / previous_close) * 100
        return change_percent


    def __convert_data_news(self) -> list:
        """Convert raw Yahoo Finance news to a clean list of dicts."""
        news = self.__get_news()
        if not news:
            return []

        data = []
        for item in news:
            content = item.get('content', {})
            title = content.get('title', 'N/A')
            summary = content.get('summary', 'N/A')
            pub_date = content.get('pubDate') or content.get('providerPublishTime')
            article_url = content['canonicalUrl']['url']
            if isinstance(pub_date, (int, float)):
                pub_date = datetime.fromtimestamp(pub_date).strftime('%Y-%m-%d %H:%M:%S')

            data.append({
                "Title": title,
                "Summary": summary,
                "Publish date": pub_date,
                "Link" : article_url,
            })
        return data

    def __convert_market_status_data(self):
        """Convert market status data to a clean list of objects."""
        market_cap = self.__get_market_cap()
        last_price = self.__get_last_price()
        last_volume = self.__get_last_volume()
        change_percent = self.__price_change_percent()
        data = [{
            "Last Price" : last_price,
            "Market Cap" : int(market_cap),
            "Last Volume" : int(last_volume),
            "Price Change Percent" : change_percent,
        }]
        return data


    def get_news_data(self):
        """Get method for news data."""
        data = self.__convert_data_news()
        return data

    def get_market_status_data(self):
        """Get method for market status data."""
        data = self.__convert_market_status_data()
        return data




