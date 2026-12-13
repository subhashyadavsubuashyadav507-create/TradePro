
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

try:
    from predictor.price_predictor import predictor
except ImportError:
    predictor = None

try:
    from predictor.sentiment import sentiment_analyzer
except ImportError:
    sentiment_analyzer = None


async def build_context(ticker: str) -> Dict[str, Any]:
    """
    Build context using available market and news data.
    Missing data remains unavailable; no fake market values.
    """

    normalized = ticker.upper().strip().replace("/", "")

    context = {
        "sentiment_scores": {
            "finbert": None,
            "reddit": None,
            "news": None,
            "overall": None,
            "label": "UNAVAILABLE",
            "news_count": 0
        },
        "fundamentals": {},
        "technicals": {},
        "macro": {},
        "risk": {},
        "prediction": {},
        "data_status": {
            "market": "unavailable",
            "news": "unavailable",
            "fundamentals": "unavailable",
            "macro": "unavailable"
        }
    }

    # Market prediction and technical indicators
    if predictor is not None:
        try:
            pred = predictor.predict(normalized, horizon=7)

            context["prediction"] = pred
            technicals = pred.get("technicals", {})

            context["technicals"] = {
                "rsi": technicals.get("rsi"),
                "macd": technicals.get("macd"),
                "macd_signal": technicals.get("macd_signal"),
                "moving_avg": technicals.get("ma_30"),
                "current_price": pred.get("current_price"),
                "ma_7": technicals.get("ma_7"),
                "ma_30": technicals.get("ma_30"),
                "volatility": technicals.get("volatility_7d"),
                "bb_position": technicals.get("bb_position")
            }

            volatility = technicals.get("volatility_7d")

            context["risk"] = {
                "volatility": volatility,
                "max_drawdown": None,
                "value_at_risk": (
                    volatility * 2
                    if volatility is not None else None
                )
            }

            context["data_status"]["market"] = "available"

        except Exception as error:
            logger.warning(
                "Market data unavailable for %s: %s",
                normalized,
                error
            )

    # News and sentiment
    if sentiment_analyzer is not None:
        try:
            sentiment = sentiment_analyzer.get_aggregate_sentiment(
                normalized
            )

            score = sentiment.get("overall_score")

            context["sentiment_scores"] = {
                "finbert": None,
                "reddit": None,
                "news": score,
                "overall": score,
                "label": sentiment.get(
                    "overall_sentiment",
                    "UNAVAILABLE"
                ),
                "news_count": sentiment.get("article_count", 0),
                "positive_ratio": (
                    sentiment.get("positive_count", 0)
                    / max(sentiment.get("article_count", 0), 1)
                )
            }

            if sentiment.get("article_count", 0) > 0:
                context["data_status"]["news"] = "available"

        except Exception as error:
            logger.warning(
                "News unavailable for %s: %s",
                normalized,
                error
            )

    # Fundamentals and macro remain unavailable until connected
    # to verified external data providers.

    return context
