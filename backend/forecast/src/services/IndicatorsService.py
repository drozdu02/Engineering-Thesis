import pandas as pd
import yfinance as yf
from datetime import datetime
from stock_indicators import Quote, indicators, EndType, CandlePart

class IndicatorsService:
    """Service for calculating stock indicators, returns Pandas DataFrames."""

    def __init__(self, ticker: str):
        self.ticker = ticker
        self.map = {
            "sma": self.sma_for_endpoint,
            "ema": self.ema_for_endpoint,
            "rsi": self.rsi_for_endpoint,
            "macd": self.macd_for_endpoint,
            "bollinger": self.bollinger_bandwidth_for_endpoint,
            "dema": self.dema_for_endpoint,
            "alma": self.alma_for_endpoint,
            "volatility": self.volatility_for_endpoint,
        }

    def __get_data(self) -> pd.DataFrame:
        """Download OHLCV data from Yahoo Finance."""
        data = yf.download(
            tickers=self.ticker,
            start='2022-01-01',
            end=datetime.now().strftime('%Y-%m-%d'),
            progress=False
        )
        if isinstance(data.columns, pd.MultiIndex):
            data.columns = data.columns.get_level_values(0)
        data.dropna(inplace=True)
        return data

    def __convert_to_quotes(self) -> list:
        """Convert DataFrame to stock_indicators Quote list."""
        data = self.__get_data()
        quotes = [
            Quote(d.to_pydatetime(), float(o), float(h), float(l), float(c), float(v))
            for d, o, h, l, c, v in zip(
                data.index, data['Open'], data['High'], data['Low'], data['Close'], data['Volume']
            )
        ]
        return quotes

    def _indicator_to_df(self, indicator_list, value_attrs: list, col_names: list) -> pd.DataFrame:
        """Convert stock_indicators list to DataFrame."""
        df_dict = {"date": [r.date.date() for r in indicator_list]}
        for attr, col in zip(value_attrs, col_names):
            df_dict[col] = [float(getattr(r, attr) or 0) for r in indicator_list]
        df = pd.DataFrame(df_dict)
        df.set_index("date", inplace=True)
        return df


    def sma(self, period: int = 20) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_sma(quotes=quotes, lookback_periods=period)
        return self._indicator_to_df(indicator, ["sma"], [f"SMA_{period}"])

    def ema(self, period: int = 20, candle_part: CandlePart = CandlePart.CLOSE) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_ema(quotes=quotes, lookback_periods=period, candle_part=candle_part)
        return self._indicator_to_df(indicator, ["ema"], [f"EMA_{period}"])

    def rsi(self, period: int = 14) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_rsi(quotes=quotes, lookback_periods=period)
        return self._indicator_to_df(indicator, ["rsi"], [f"RSI_{period}"])

    def macd(self) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_macd(quotes=quotes)
        return self._indicator_to_df(indicator, ["macd"], ["MACD"])

    def bollinger(self, period: int = 20) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_bollinger_bands(quotes=quotes, lookback_periods=period)
        return self._indicator_to_df(
            indicator,
            ["sma", "upper_band", "lower_band", "percent_b", "width"],
            [f"BB_Mid_{period}", f"BB_Upper_{period}", f"BB_Lower_{period}", f"BB_PercentB_{period}", f"BB_Width_{period}"]
        )

    def dema(self, period: int = 14) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_dema(quotes=quotes, lookback_periods=period)
        return self._indicator_to_df(indicator, ["dema"], [f"DEMA_{period}"])

    def alma(self) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_alma(quotes=quotes)
        return self._indicator_to_df(indicator, ["alma"], ["ALMA"])

    def volatility_stop(self, period: int = 7) -> pd.DataFrame:
        quotes = self.__convert_to_quotes()
        indicator = indicators.get_volatility_stop(quotes=quotes, lookback_periods=period)
        return self._indicator_to_df(indicator, ["sar", "is_stop", "upper_band", "lower_band"],
                                     ["VStop_SAR", "VStop_IsStop", "VStop_Upper", "VStop_Lower"])

    def all_indicators(self) -> pd.DataFrame:
        """Return one DataFrame with all major indicators combined."""
        df = self.__get_data()[['Close']].copy()
        df.index = df.index.date
        df = df.join(self.sma(20), how='outer')
        df = df.join(self.ema(12), how='outer')
        df = df.join(self.ema(26), how='outer')
        df = df.join(self.rsi(14), how='outer')
        df = df.join(self.macd(), how='outer')
        df = df.join(self.bollinger(20), how='outer')
        df = df.join(self.dema(14), how='outer')
        df = df.join(self.alma(), how='outer')
        df = df.join(self.volatility_stop(7), how='outer')

        df.fillna(method='ffill', inplace=True)
        df.fillna(0, inplace=True)
        return df

    def sma_for_endpoint(self):
        indicator = self.sma()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        prices = indicator['SMA_20'].tolist()
        return [{"date" : d, "price" : p} for d, p in zip(dates, prices)]

    def ema_for_endpoint(self):
        indicator = self.ema()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        prices = indicator['EMA_20'].tolist()
        return [{"date" : d, "price" : p} for d, p in zip(dates, prices)]

    def rsi_for_endpoint(self):
        indicator = self.rsi()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        prices = indicator['RSI_14'].tolist()
        return [{"date" : d, "price" : p} for d, p in zip(dates, prices)]

    def macd_for_endpoint(self):
        indicator = self.macd()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        prices = indicator['MACD'].tolist()
        return [{"date" : d, "price": p} for d, p in zip(dates, prices)]


    def bollinger_bandwidth_for_endpoint(self):
        indicator = self.bollinger()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        return [
            {
                "date": d,
                "mid": mid,
                "upper": upper,
                "lower": lower,
                "percent_b": percent_b,
                "width": width,
            }
            for d, mid, upper, lower, percent_b, width in zip(
                dates,
                indicator["BB_Mid_20"].round(2).tolist(),
                indicator["BB_Upper_20"].round(2).tolist(),
                indicator["BB_Lower_20"].round(2).tolist(),
                indicator["BB_PercentB_20"].round(3).tolist(),
                indicator["BB_Width_20"].round(3).tolist(),
            )
        ]
    def dema_for_endpoint(self):
        indicator = self.dema()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        prices = indicator["DEMA_14"].tolist()
        return [{"date" : d, "price" : p} for d, p in zip(dates, prices)]

    def alma_for_endpoint(self):
        indicator = self.alma()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        prices = indicator["ALMA"].tolist()
        return [{"date" : d, "price" : p} for d, p in zip(dates, prices)]

    def volatility_for_endpoint(self):
        indicator = self.volatility_stop()
        date_idx = pd.to_datetime(indicator.index)
        dates = date_idx.strftime('%Y-%m-%d').tolist()
        return  [
            {
                "date" : d,
                "vstop_sar" : vssar,
                "vstop_is_stop" : vsis,
                "vstop_upper" : vsu,
                "vstop_lower" : vsl,
            }
            for d, vssar, vsis, vsu, vsl in zip(
                dates,
                indicator['VStop_SAR'].round(2).tolist(),
                indicator['VStop_IsStop'].round(2).tolist(),
                indicator['VStop_Upper'].round(2).tolist(),
                indicator['VStop_Lower'].round(2).tolist(),
            )
        ]

    def indicators(self, indicator : str):
        indicator = indicator.lower().strip()
        if indicator not in self.map:
            raise ValueError(f"Error indicator {indicator} is not found")

        return self.map[indicator]()

    def get_data(self):
        data = self.__get_data()
        dates = pd.to_datetime(data.index).strftime('%Y-%m-%d').tolist()
        prices = data['Close'].tolist()
        chart_data = [{
            "date": d,
            "price": p,
        }
        for d, p in zip(dates, prices)]
        return chart_data

if __name__ == "__main__":
    service = IndicatorsService("AAPL")
    # bollinger_bandwidth = service.bollinger()
    # print(bollinger_bandwidth)
    # vol = service.volatility_for_endpoint()
    # print(vol)
    # ema = service.alma_for_endpoint()
    # print(ema)
    # test = service.indicators(indicator="SMA")
    # print(test)
    data = service.get_data()
    print(data)