
from datetime import datetime, timezone
from typing import Dict, Any

from agents.base_agent import BaseTradingAgent, AgentOpinion


class SentimentAnalystAgent(BaseTradingAgent):

    async def analyze(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> AgentOpinion:

        sentiment = context.get("sentiment_scores", {})

        finbert = float(sentiment.get("finbert", 0) or 0)
        reddit = float(sentiment.get("reddit", 0) or 0)
        news = float(sentiment.get("news", 0) or 0)

        # Keep all scores within -1 to +1
        finbert = max(-1.0, min(1.0, finbert))
        reddit = max(-1.0, min(1.0, reddit))
        news = max(-1.0, min(1.0, news))

        # Only use sources that are actually available
        available = []

        if sentiment.get("finbert") is not None:
            available.append((finbert, 0.5))

        if sentiment.get("reddit") is not None:
            available.append((reddit, 0.3))

        if sentiment.get("news") is not None:
            available.append((news, 0.2))

        if available:
            total_weight = sum(weight for _, weight in available)

            composite = sum(
                score * weight for score, weight in available
            ) / total_weight
        else:
            composite = 0.0

        factors = []

        if sentiment.get("finbert") is not None:
            factors.append(f"FinBERT score: {finbert:.2f}")

        if sentiment.get("reddit") is not None:
            factors.append(f"Reddit score: {reddit:.2f}")

        if sentiment.get("news") is not None:
            factors.append(f"News score: {news:.2f}")

        # Determine direction conservatively
        if composite > 0.25:
            direction = "bullish"
        elif composite < -0.25:
            direction = "bearish"
        else:
            direction = "neutral"

        source_count = len(available)

        if source_count == 0:
            confidence = 0
            suggested_action = "wait"
            factors = ["No sentiment data available"]

        else:
            confidence = min(
                75,
                int(35 + abs(composite) * 40 + source_count * 5)
            )

            suggested_action = "wait"

            if direction == "bullish" and confidence >= 65:
                suggested_action = "buy"

            elif direction == "bearish" and confidence >= 65:
                suggested_action = "sell"

        return AgentOpinion(
            agent_name=self.name,
            ticker=ticker,
            timestamp=datetime.now(timezone.utc),
            direction=direction,
            confidence=confidence,
            reasoning=(
                f"Sentiment composite: {composite:.2f}. "
                f"Available sources: {source_count}"
            ),
            key_factors=factors,
            suggested_action=suggested_action,
            suggested_position_size=(
                0.05 if confidence >= 65 else 0.02
            )
        )
