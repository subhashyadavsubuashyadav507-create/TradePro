
"""
India Trade Pro - ML Price Predictor
Indian Stocks (NSE), Crypto, Technical Indicators and Price Predictions.

Market data source: Yahoo Finance (yfinance).
Predictions are estimates, not guaranteed market outcomes.
"""

import logging
from datetime import datetime
from typing import Dict, Any, Optional, Tuple

import numpy as np
import pandas as pd

try:
    import yfinance as yf
except ImportError:
    yf = None

try:
    from lightgbm import LGBMRegressor
except ImportError:
    LGBMRegressor = None


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TechnicalIndicators:

    @staticmethod
    def calculate_rsi(prices, period=14):
        delta = prices.diff()
        gain = delta.clip(lower=0).rolling(period).mean()
        loss = (-delta.clip(upper=0)).rolling(period).mean()
        rs = gain / loss.replace(0, np.nan)
        return 100 - (100 / (1 + rs))

    @staticmethod
    def calculate_macd(prices, fast=12, slow=26, signal=9):
        exp_fast = prices.ewm(span=fast, adjust=False).mean()
        exp_slow = prices.ewm(span=slow, adjust=False).mean()
        macd = exp_fast - exp_slow
        signal_line = macd.ewm(span=signal, adjust=False).mean()
        return macd, signal_line, macd - signal_line

    @staticmethod
    def calculate_bollinger_bands(prices, period=20, std_dev=2):
        sma = prices.rolling(period).mean()
        std = prices.rolling(period).std()
        return sma + std_dev * std, sma, sma - std_dev * std

    @staticmethod
    def calculate_atr(high, low, close, period=14):
        tr1 = high - low
        tr2 = (high - close.shift()).abs()
        tr3 = (low - close.shift()).abs()
        tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
        return tr.rolling(period).mean()


class PricePredictor:

    INDIAN_STOCKS = {
        "RELIANCE": "RELIANCE.NS",
        "TCS": "TCS.NS",
        "INFY": "INFY.NS",
        "HDFCBANK": "HDFCBANK.NS",
        "ICICIBANK": "ICICIBANK.NS",
        "SBIN": "SBIN.NS",
        "BHARTIARTL": "BHARTIARTL.NS",
        "ITC": "ITC.NS",
        "LT": "LT.NS",
        "AXISBANK": "AXISBANK.NS",
        "KOTAKBANK": "KOTAKBANK.NS",
        "WIPRO": "WIPRO.NS",
        "HCLTECH": "HCLTECH.NS",
        "MARUTI": "MARUTI.NS",
        "TATAMOTORS": "TATAMOTORS.NS",
        "SUNPHARMA": "SUNPHARMA.NS",
        "TITAN": "TITAN.NS",
        "ULTRACEMCO": "ULTRACEMCO.NS",
        "ASIANPAINT": "ASIANPAINT.NS",
        "BAJFINANCE": "BAJFINANCE.NS",
    }

    CRYPTO_SYMBOLS = {
        "BTC": "BTC-USD",
        "BTCUSD": "BTC-USD",
        "BTC/USD": "BTC-USD",
        "BTC-USD": "BTC-USD",
        "ETH": "ETH-USD",
        "ETHUSD": "ETH-USD",
        "ETH/USD": "ETH-USD",
        "ETH-USD": "ETH-USD",
        "SOL": "SOL-USD",
        "SOLUSD": "SOL-USD",
        "SOL/USD": "SOL-USD",
        "SOL-USD": "SOL-USD",
    }

    PERIODS = {
        "1d": "1d",
        "5d": "5d",
        "1mo": "1mo",
        "3mo": "3mo",
        "6mo": "6mo",
        "1y": "1y",
        "2y": "2y",
        "5y": "5y",
        "max": "max",
    }

    def __init__(self):
        self.indicators = TechnicalIndicators()

    def normalize_symbol(self, symbol: str) -> str:
        """Convert user symbol into Yahoo Finance format."""

        if not symbol:
            raise ValueError("Stock symbol is required.")

        original = symbol.strip().upper()

        if original in self.CRYPTO_SYMBOLS:
            return self.CRYPTO_SYMBOLS[original]

        if original in self.INDIAN_STOCKS:
            return self.INDIAN_STOCKS[original]

        if original.endswith(".NS") or original.endswith(".BO"):
            return original

        if original.endswith("-USD"):
            return original

        # Do not silently treat unknown symbols as Indian stocks.
        return original

    def fetch_data(
        self,
        symbol: str,
        period: str = "2y"
    ) -> Optional[pd.DataFrame]:
        """Fetch real historical market data."""

        if yf is None:
            raise RuntimeError(
                "yfinance is not installed. Install it in requirements.txt."
            )

        yahoo_symbol = self.normalize_symbol(symbol)
        period = self.PERIODS.get(period, "1y")

        try:
            logger.info(
                "Fetching market data: %s (%s)",
                symbol,
                yahoo_symbol
            )

            ticker = yf.Ticker(yahoo_symbol)
            df = ticker.history(
                period=period,
                interval="1d",
                auto_adjust=True
            )

            if df is None or df.empty:
                raise ValueError(
                    f"No market data available for {yahoo_symbol}."
                )

            # Handle possible multi-level columns.
            if isinstance(df.columns, pd.MultiIndex):
                df.columns = df.columns.get_level_values(0)

            df = df.reset_index()
            df.columns = [
                str(column).lower().replace(" ", "_")
                for column in df.columns
            ]

            if "datetime" in df.columns and "date" not in df.columns:
                df = df.rename(columns={"datetime": "date"})

            required = [
                "date", "open", "high",
                "low", "close", "volume"
            ]

            for column in required:
                if column not in df.columns:
                    raise ValueError(
                        f"Missing market data column: {column}"
                    )

            df = df[required].copy()

            for column in [
                "open", "high", "low", "close", "volume"
            ]:
                df[column] = pd.to_numeric(
                    df[column], errors="coerce"
                )

            df = df.dropna(
                subset=["open", "high", "low", "close"]
            )

            df = df[df["close"] > 0]

            if df.empty:
                raise ValueError("Market data contains no valid prices.")

            return df.reset_index(drop=True)

        except Exception as error:
            logger.exception(
                "Market data fetch failed for %s",
                yahoo_symbol
            )
            raise ValueError(
                f"Unable to fetch real market data for "
                f"{yahoo_symbol}: {error}"
            ) from error

    def add_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Calculate technical indicators."""

        df = df.copy()

        df["returns"] = df["close"].pct_change()
        df["log_returns"] = np.log(
            df["close"] / df["close"].shift(1)
        )

        for window in [7, 14, 30, 50]:
            df[f"ma_{window}"] = (
                df["close"].rolling(window).mean()
            )
            df[f"ma_ratio_{window}"] = (
                df["close"] / df[f"ma_{window}"]
            )

        for lag in [1, 3, 7, 14]:
            df[f"return_lag_{lag}"] = (
                df["returns"].shift(lag)
            )
            df[f"price_lag_{lag}"] = (
                df["close"].shift(lag)
            )

        df["rsi"] = self.indicators.calculate_rsi(
            df["close"]
        )

        macd, signal, hist = (
            self.indicators.calculate_macd(df["close"])
        )

        df["macd"] = macd
        df["macd_signal"] = signal
        df["macd_hist"] = hist

        upper, middle, lower = (
            self.indicators.calculate_bollinger_bands(
                df["close"]
            )
        )

        df["bb_upper"] = upper
        df["bb_middle"] = middle
        df["bb_lower"] = lower

        band_width = (upper - lower).replace(0, np.nan)

        df["bb_position"] = (
            (df["close"] - lower) / band_width
        )

        df["volatility_7"] = (
            df["returns"].rolling(7).std()
        )

        df["volatility_30"] = (
            df["returns"].rolling(30).std()
        )

        df["atr"] = self.indicators.calculate_atr(
            df["high"], df["low"], df["close"]
        )

        df["volume_ma_7"] = (
            df["volume"].rolling(7).mean()
        )

        df["volume_ratio"] = (
            df["volume"] /
            df["volume_ma_7"].replace(0, np.nan)
        )

        return df

    def _feature_columns(self, df):
        excluded = {
            "date", "target", "close",
            "open", "high", "low", "volume"
        }

        return [
            column for column in df.columns
            if column not in excluded
        ]

    def _prepare_training_data(self, df, horizon):
        features = self.add_features(df)

        features["target"] = (
            features["close"].shift(-horizon)
            / features["close"] - 1
        )

        columns = self._feature_columns(features)

        clean = features.dropna(
            subset=columns + ["target"]
        )

        return (
            clean[columns],
            clean["target"],
            columns
        )

    def _recommendation(self, change):
        if change > 3:
            return "STRONG_BUY"
        if change > 1:
            return "BUY"
        if change < -3:
            return "STRONG_SELL"
        if change < -1:
            return "SELL"
        return "HOLD"

    def _make_result(
        self,
        symbol,
        current_price,
        predicted_change,
        horizon,
        technicals,
        confidence,
        top_features=None,
        fallback=False
    ):
        predicted_price = (
            current_price * (1 + predicted_change / 100)
        )

        result = {
            "symbol": symbol.upper(),
            "current_price": round(float(current_price), 2),
            "predicted_price": round(float(predicted_price), 2),
            "predicted_change": round(float(predicted_change), 2),
            "horizon_days": int(horizon),
            "confidence": round(float(confidence), 1),
            "recommendation": self._recommendation(
                predicted_change
            ),
            "technicals": technicals,
            "top_factors": top_features or [],
            "timestamp": datetime.now().isoformat(),
            "fallback": fallback,
            "currency": (
                "USD" if self.normalize_symbol(symbol).endswith("-USD")
                else "INR"
            ),
        }

        return result

    def _technical_summary(self, features, current_price):
        latest = features.iloc[-1]

        def safe_number(value, default=0):
            if pd.isna(value) or not np.isfinite(value):
                return float(default)
            return float(value)

        return {
            "rsi": round(
                safe_number(latest.get("rsi"), 50), 2
            ),
            "macd": round(
                safe_number(latest.get("macd")), 4
            ),
            "macd_signal": round(
                safe_number(latest.get("macd_signal")), 4
            ),
            "volatility_7d": round(
                safe_number(latest.get("volatility_7"), 0.02)
                * 100, 2
            ),
            "bb_position": round(
                safe_number(latest.get("bb_position"), 0.5), 2
            ),
            "ma_7": round(
                safe_number(latest.get("ma_7"), current_price), 2
            ),
            "ma_30": round(
                safe_number(latest.get("ma_30"), current_price), 2
            ),
        }

    def predict(self, symbol: str, horizon: int = 7):
        """Train a symbol-specific model and predict."""

        if horizon not in [1, 7, 30]:
            raise ValueError("Horizon must be 1, 7 or 30 days.")

        df = self.fetch_data(symbol, period="2y")

        if len(df) < 100:
            raise ValueError(
                f"Insufficient real historical data for {symbol}."
            )

        features = self.add_features(df)
        current_price = float(features["close"].iloc[-1])

        technicals = self._technical_summary(
            features, current_price
        )

        if LGBMRegressor is None:
            return self._fallback_prediction(
                symbol, horizon, df, features
            )

        X, y, columns = self._prepare_training_data(
            df, horizon
        )

        if len(X) < 50:
            return self._fallback_prediction(
                symbol, horizon, df, features
            )

        split = int(len(X) * 0.8)

        X_train, X_test = X.iloc[:split], X.iloc[split:]
        y_train, y_test = y.iloc[:split], y.iloc[split:]

        model = LGBMRegressor(
            n_estimators=100,
            learning_rate=0.05,
            max_depth=6,
            num_leaves=31,
            random_state=42,
            verbose=-1
        )

        model.fit(X_train, y_train)

        latest = features[columns].dropna().iloc[-1:]

        predicted_return = float(
            model.predict(latest)[0]
        )

        predicted_change = predicted_return * 100

        volatility = float(
            features["volatility_7"].iloc[-1]
        )

        confidence = max(
            30, min(85, 70 - volatility * 500)
        )

        if len(X_test) > 0:
            test_score = model.score(X_test, y_test)
            if np.isfinite(test_score):
                confidence = max(
                    30, min(90, confidence + max(0, test_score * 10))
                )

        importances = model.feature_importances_
        indices = np.argsort(importances)[-5:][::-1]

        top_features = [
            {
                "feature": columns[int(index)],
                "importance": float(
                    round(importances[int(index)], 3)
                )
            }
            for index in indices
        ]

        return self._make_result(
            symbol,
            current_price,
            predicted_change,
            horizon,
            technicals,
            confidence,
            top_features
        )

    def _fallback_prediction(
        self, symbol, horizon, df, features
    ):
        """Basic momentum estimate using real market data."""

        current_price = float(df["close"].iloc[-1])

        ma_7 = float(
            df["close"].rolling(7).mean().iloc[-1]
        )

        ma_30 = float(
            df["close"].rolling(30).mean().iloc[-1]
        )

        momentum = (
            (current_price - ma_30) / ma_30
        ) if ma_30 else 0

        predicted_change = float(
            np.clip(momentum * 10, -10, 10)
        )

        technicals = self._technical_summary(
            features, current_price
        )

        return self._make_result(
            symbol,
            current_price,
            predicted_change,
            horizon,
            technicals,
            45.0,
            fallback=True
        )

    def predict_multi_horizon(
        self, symbol: str, horizons=None
    ):
        """Generate separate predictions for each horizon."""

        if horizons is None:
            horizons = [1, 7, 30]

        results = {}

        for horizon in horizons:
            label = f"{horizon}d"

            try:
                results[label] = self.predict(
                    symbol, int(horizon)
                )
            except Exception as error:
                logger.exception(
                    "Prediction failed for %s (%s)",
                    symbol, label
                )
                results[label] = {
                    "symbol": symbol.upper(),
                    "error": str(error),
                    "horizon_days": int(horizon)
                }

        return results

    def get_current_price(self, symbol: str):
        """Return latest available market price."""

        df = self.fetch_data(symbol, period="5d")

        latest = float(df["close"].iloc[-1])

        previous = (
            float(df["close"].iloc[-2])
            if len(df) > 1 else latest
        )

        change = (
            (latest / previous - 1) * 100
            if previous else 0
        )

        return {
            "symbol": symbol.upper(),
            "yahoo_symbol": self.normalize_symbol(symbol),
            "price": round(latest, 2),
            "change_24h": round(change, 2),
            "currency": (
                "USD" if self.normalize_symbol(symbol).endswith("-USD")
                else "INR"
            ),
            "timestamp": datetime.now().isoformat()
        }

    def get_history(self, symbol: str, period="1y"):
        """Return historical OHLCV records."""

        df = self.fetch_data(symbol, period=period)

        records = []

        for _, row in df.iterrows():
            date_value = row["date"]

            if hasattr(date_value, "isoformat"):
                date_value = date_value.isoformat()
            else:
                date_value = str(date_value)

            records.append({
                "date": date_value,
                "open": round(float(row["open"]), 2),
                "high": round(float(row["high"]), 2),
                "low": round(float(row["low"]), 2),
                "close": round(float(row["close"]), 2),
                "volume": int(row["volume"])
            })

        return records


# Shared predictor instance
predictor = PricePredictor()
