
"""
India Trade Pro - Financial News Sentiment Analyzer
Uses RSS news feeds and keyword-based sentiment analysis.
Does not generate fake news.
"""

import os
import re
import logging
from datetime import datetime, timezone
from typing import Dict, List, Any
from urllib.parse import quote

try:
    import feedparser
except ImportError:
    feedparser = None

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SentimentAnalyzer:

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

    POSITIVE_WORDS = {
        "surge", "jump", "rally", "gain", "rise", "bullish",
        "growth", "profit", "beat", "outperform", "upgrade",
        "strong", "positive", "optimistic", "recover", "soar",
        "breakthrough", "success", "record", "high", "buy",
        "expansion", "revenue", "dividend", "approval"
    }

    NEGATIVE_WORDS = {
        "crash", "plunge", "fall", "drop", "decline", "bearish",
        "loss", "miss", "fail", "underperform", "downgrade",
        "weak", "negative", "recession", "warning", "concern",
        "risk", "fear", "uncertain", "volatile", "worst",
        "fraud", "debt", "default", "investigation"
    }

    NEWS_FEEDS = {
        "Google News": (
            "https://news.google.com/rss/search?q={symbol}+stock&hl=en-IN&gl=IN&ceid=IN:en"
        )
    }

    def normalize_symbol(self, symbol: str) -> str:
        symbol = symbol.strip().upper()

        if symbol in self.INDIAN_STOCKS:
            return self.INDIAN_STOCKS[symbol]

        return symbol

    def analyze_text(self, text: str) -> Dict[str, Any]:

        if not text:
            return {
                "score": 0,
                "label": "NEUTRAL",
                "confidence": 0
            }

        words = set(re.findall(r"\b[a-zA-Z]+\b", text.lower()))

        positive = len(words & self.POSITIVE_WORDS)
        negative = len(words & self.NEGATIVE_WORDS)

        total = positive + negative

        if total == 0:
            return {
                "score": 0,
                "label": "NEUTRAL",
                "confidence": 0.3
            }

        score = (positive - negative) / total

        if score > 0.2:
            label = "POSITIVE"
        elif score < -0.2:
            label = "NEGATIVE"
        else:
            label = "NEUTRAL"

        confidence = min(0.5 + total * 0.1, 0.85)

        return {
            "score": round(score, 3),
            "label": label,
            "confidence": round(confidence, 3),
            "positive_words": positive,
            "negative_words": negative
        }

    def fetch_news(
        self,
        symbol: str,
        max_items: int = 10
    ) -> List[Dict[str, Any]]:

        if feedparser is None:
            logger.error("feedparser is not installed")
            return []

        normalized = self.normalize_symbol(symbol)
        search_symbol = normalized.replace(".NS", "").replace(".BO", "")

        articles = []
        seen_links = set()

        for source, template in self.NEWS_FEEDS.items():

            try:
                url = template.format(
                    symbol=quote(search_symbol)
                )

                feed = feedparser.parse(url)

                for entry in feed.entries:

                    title = entry.get("title", "").strip()
                    link = entry.get("link", "")

                    if not title or link in seen_links:
                        continue

                    seen_links.add(link)

                    sentiment = self.analyze_text(title)

                    articles.append({
                        "title": title,
                        "source": source,
                        "link": link,
                        "published": entry.get("published", ""),
                        "sentiment": sentiment["label"],
                        "sentiment_score": sentiment["score"],
                        "confidence": sentiment["confidence"]
                    })

                    if len(articles) >= max(1, min(max_items, 30)):
                        break

            except Exception as error:
                logger.warning(
                    "News fetch failed for %s: %s",
                    source,
                    error
                )

        return articles[:max(1, min(max_items, 30))]

    def get_aggregate_sentiment(
        self,
        symbol: str
    ) -> Dict[str, Any]:

        articles = self.fetch_news(symbol)

        if not articles:
            return {
                "symbol": symbol.upper(),
                "overall_sentiment": "UNAVAILABLE",
                "overall_score": None,
                "confidence": 0,
                "article_count": 0,
                "message": "No verified news articles available.",
                "timestamp": datetime.now(timezone.utc).isoformat()
            }

        scores = [article["sentiment_score"] for article in articles]

        average = sum(scores) / len(scores)

        if average > 0.15:
            overall = "POSITIVE"
        elif average < -0.15:
            overall = "NEGATIVE"
        else:
            overall = "NEUTRAL"

        return {
            "symbol": symbol.upper(),
            "overall_sentiment": overall,
            "overall_score": round(average, 3),
            "confidence": round(
                sum(a["confidence"] for a in articles) / len(articles),
                3
            ),
            "article_count": len(articles),
            "positive_count": sum(
                a["sentiment"] == "POSITIVE" for a in articles
            ),
            "negative_count": sum(
                a["sentiment"] == "NEGATIVE" for a in articles
            ),
            "neutral_count": sum(
                a["sentiment"] == "NEUTRAL" for a in articles
            ),
            "timestamp": datetime.now(timezone.utc).isoformat()
        }


sentiment_analyzer = SentimentAnalyzer()
