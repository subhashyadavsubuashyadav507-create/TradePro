
from agents.base_agent import BaseTradingAgent, AgentOpinion
from datetime import datetime, timezone
from typing import Dict, Any


class FundamentalAnalystAgent(BaseTradingAgent):

    async def analyze(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> AgentOpinion:

        fundamentals = context.get("fundamentals", {})

        pe_ratio = fundamentals.get("pe_ratio")
        earnings_growth = fundamentals.get("earnings_growth")
        insider_trades = fundamentals.get("insider_trades")

        score = 0
        factors = []
        available_data = 0

        # P/E analysis
        if pe_ratio is not None:
            try:
                pe_ratio = float(pe_ratio)

                if pe_ratio > 0:
                    available_data += 1

                    if pe_ratio < 15:
                        score += 1
                        factors.append(f"Relatively low P/E: {pe_ratio}")

                    elif pe_ratio > 25:
                        score -= 1
                        factors.append(f"Relatively high P/E: {pe_ratio}")

                    else:
                        factors.append(f"P/E within comparison range: {pe_ratio}")

            except (ValueError, TypeError):
                pass

        # Earnings growth analysis
        if earnings_growth is not None:
            try:
                earnings_growth = float(earnings_growth)
                available_data += 1

                if earnings_growth > 10:
                    score += 1
                    factors.append(
                        f"Strong earnings growth: {earnings_growth}%"
                    )

                elif earnings_growth < 0:
                    score -= 1
                    factors.append("Negative earnings growth")

                else:
                    factors.append(
                        f"Moderate earnings growth: {earnings_growth}%"
                    )

            except (ValueError, TypeError):
                pass

        # Insider trades analysis
        if insider_trades is not None:
            try:
                insider_trades = float(insider_trades)
                available_data += 1

                if insider_trades > 0:
                    score += 1
                    factors.append("Reported insider buying")

                elif insider_trades < 0:
                    score -= 1
                    factors.append("Reported insider selling")

            except (ValueError, TypeError):
                pass

        # No verified fundamental data
        if available_data == 0:
            direction = "neutral"
            confidence = 0
            action = "wait"

            factors = [
                "Verified fundamental data unavailable",
                "No investment conclusion generated"
            ]

        else:
            if score >= 2:
                direction = "bullish"
                confidence = 55 + score * 10

            elif score <= -1:
                direction = "bearish"
                confidence = 55 + abs(score) * 10

            else:
                direction = "neutral"
                confidence = 40 + available_data * 5

            confidence = min(confidence, 85)
            action = "wait"

            if direction == "bullish" and confidence >= 70:
                action = "buy"

            elif direction == "bearish" and confidence >= 70:
                action = "sell"

        return AgentOpinion(
            agent_name=self.name,
            ticker=ticker,
            timestamp=datetime.now(timezone.utc),
            direction=direction,
            confidence=confidence,
            reasoning=(
                f"Fundamental score: {score}; "
                f"verified data fields: {available_data}"
            ),
            key_factors=factors or ["No strong fundamental signal"],
            suggested_action=action,
            suggested_position_size=(
                0.04 if direction == "bullish" and confidence >= 70
                else 0.01
            )
        )
