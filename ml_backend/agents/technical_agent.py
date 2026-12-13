
from agents.base_agent import BaseTradingAgent, AgentOpinion
from datetime import datetime, timezone
from typing import Dict, Any


class TechnicalAnalystAgent(BaseTradingAgent):

    async def analyze(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> AgentOpinion:

        technicals = context.get("technicals") or {}

        rsi = technicals.get("rsi")
        macd = technicals.get("macd")
        moving_avg = technicals.get("moving_avg")
        current_price = technicals.get("current_price")

        score = 0
        factors = []
        available_data = 0

        # RSI analysis
        if rsi is not None:
            try:
                rsi = float(rsi)
                if 0 <= rsi <= 100:
                    available_data += 1
                    if rsi < 30:
                        score += 1
                        factors.append(f"Oversold (RSI: {rsi:.2f})")
                    elif rsi > 70:
                        score -= 1
                        factors.append(f"Overbought (RSI: {rsi:.2f})")
                    else:
                        factors.append(f"RSI neutral ({rsi:.2f})")
            except (TypeError, ValueError):
                pass

        # MACD analysis
        if macd is not None:
            try:
                macd = float(macd)
                available_data += 1
                if macd > 0:
                    score += 1
                    factors.append("MACD positive")
                elif macd < 0:
                    score -= 1
                    factors.append("MACD negative")
                else:
                    factors.append("MACD neutral")
            except (TypeError, ValueError):
                pass

        # Moving average analysis
        if current_price is not None and moving_avg is not None:
            try:
                current_price = float(current_price)
                moving_avg = float(moving_avg)

                if current_price > 0 and moving_avg > 0:
                    available_data += 1
                    if current_price > moving_avg:
                        score += 1
                        factors.append("Price above moving average")
                    elif current_price < moving_avg:
                        score -= 1
                        factors.append("Price below moving average")
                    else:
                        factors.append("Price at moving average")
            except (TypeError, ValueError):
                pass

        # Do not generate a signal without real indicator data
        if available_data == 0:
            direction = "neutral"
            confidence = 0
            action = "wait"
            position_size = 0.0
            factors = ["Technical indicator data unavailable"]

        else:
            if score >= 2:
                direction = "bullish"
                confidence = min(55 + score * 10, 85)
            elif score <= -2:
                direction = "bearish"
                confidence = min(55 + abs(score) * 10, 85)
            else:
                direction = "neutral"
                confidence = 40 + available_data * 5

            action = (
                "buy" if direction == "bullish" and confidence >= 70
                else "sell" if direction == "bearish" and confidence >= 70
                else "wait"
            )

            position_size = (
                0.03 if action == "buy"
                else 0.0
            )

        return AgentOpinion(
            agent_name=self.name,
            ticker=ticker,
            timestamp=datetime.now(timezone.utc),
            direction=direction,
            confidence=confidence,
            reasoning=f"Technical score: {score}; available indicators: {available_data}",
            key_factors=factors or ["Insufficient technical signals"],
            suggested_action=action,
            suggested_position_size=position_size
        )
