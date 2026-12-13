
from agents.base_agent import BaseTradingAgent, AgentOpinion
from datetime import datetime, timezone
from typing import Dict, Any


class MacroEconomistAgent(BaseTradingAgent):

    async def analyze(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> AgentOpinion:

        macro = context.get("macro") or {}

        interest_rate = macro.get("interest_rate")
        inflation = macro.get("inflation")
        market_regime = macro.get("market_regime")

        score = 0
        factors = []
        available_data = 0

        # Interest rate analysis
        if interest_rate is not None:
            try:
                interest_rate = float(interest_rate)

                if 0 <= interest_rate <= 30:
                    available_data += 1

                    if interest_rate < 3:
                        score += 1
                        factors.append("Low interest rates")
                    elif interest_rate > 5:
                        score -= 1
                        factors.append("High interest rates")
                    else:
                        factors.append("Moderate interest rates")

            except (TypeError, ValueError):
                pass

        # Inflation analysis
        if inflation is not None:
            try:
                inflation = float(inflation)

                if 0 <= inflation <= 100:
                    available_data += 1

                    if inflation < 2:
                        score += 1
                        factors.append("Low inflation")
                    elif inflation > 4:
                        score -= 1
                        factors.append("High inflation")
                    else:
                        factors.append("Moderate inflation")

            except (TypeError, ValueError):
                pass

        # Market regime analysis
        if isinstance(market_regime, str):
            regime = market_regime.strip().lower()

            if regime in ("bullish", "bearish", "neutral"):
                available_data += 1

                if regime == "bullish":
                    score += 1
                    factors.append("Bullish market regime")
                elif regime == "bearish":
                    score -= 1
                    factors.append("Bearish market regime")
                else:
                    factors.append("Neutral market regime")

        # No reliable macro data
        if available_data == 0:
            direction = "neutral"
            confidence = 0
            factors = ["Macro data unavailable"]
            reasoning = "No valid macroeconomic indicators available."

        else:
            if score >= 2:
                direction = "bullish"
                confidence = 60 + available_data * 5
            elif score <= -2:
                direction = "bearish"
                confidence = 60 + available_data * 5
            else:
                direction = "neutral"
                confidence = 40 + available_data * 5

            confidence = min(confidence, 75)

            reasoning = (
                f"Macro score: {score}; "
                f"available indicators: {available_data}/3"
            )

        return AgentOpinion(
            agent_name=self.name,
            ticker=ticker,
            timestamp=datetime.now(timezone.utc),
            direction=direction,
            confidence=confidence,
            reasoning=reasoning,
            key_factors=factors or ["Insufficient macro signals"],
            suggested_action="wait",
            suggested_position_size=0.0
        )
