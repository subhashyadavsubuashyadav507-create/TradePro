
from agents.base_agent import BaseTradingAgent, AgentOpinion
from datetime import datetime, timezone
from typing import Dict, Any


class RiskManagerAgent(BaseTradingAgent):

    async def analyze(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> AgentOpinion:

        risk_data = context.get("risk") or {}

        volatility = risk_data.get("volatility")
        max_drawdown = risk_data.get("max_drawdown")
        var = risk_data.get("value_at_risk")

        factors = []
        available_data = 0
        risk_components = []

        def read_risk_value(value, label):
            try:
                number = float(value)
                if 0 <= number <= 100:
                    return number
            except (TypeError, ValueError):
                pass
            return None

        volatility = read_risk_value(volatility, "Volatility")
        max_drawdown = read_risk_value(max_drawdown, "Max Drawdown")
        var = read_risk_value(var, "Value at Risk")

        if volatility is not None:
            available_data += 1
            risk_components.append((volatility, 0.4))
            factors.append(f"Volatility: {volatility:.2f}%")

        if max_drawdown is not None:
            available_data += 1
            risk_components.append((max_drawdown, 0.3))
            factors.append(f"Maximum drawdown: {max_drawdown:.2f}%")

        if var is not None:
            available_data += 1
            risk_components.append((var, 0.3))
            factors.append(f"Value at Risk: {var:.2f}%")

        # Missing risk data: do not invent a risk score
        if available_data == 0:
            risk_score = None
            risk_level = "unavailable"
            confidence = 0
            max_position = 0.0

            factors = ["Risk data unavailable; position size not recommended"]

            reasoning = (
                "Risk assessment unavailable because valid risk data "
                "was not provided."
            )

        else:
            # Reweight available components only
            total_weight = sum(weight for _, weight in risk_components)

            risk_score = sum(
                value * weight for value, weight in risk_components
            ) / total_weight

            if risk_score < 20:
                risk_level = "low"
                max_position = 0.02
            elif risk_score < 40:
                risk_level = "medium"
                max_position = 0.01
            else:
                risk_level = "high"
                max_position = 0.0

            confidence = min(available_data * 25, 75)

            if risk_score >= 40:
                factors.append("High risk: new position not recommended")
            elif risk_score >= 20:
                factors.append("Moderate risk: position size restricted")
            else:
                factors.append("Lower measured risk; losses are still possible")

            reasoning = (
                f"Risk score: {risk_score:.1f}/100 - "
                f"{risk_level.upper()} risk. "
                f"Available risk indicators: {available_data}/3."
            )

        return AgentOpinion(
            agent_name=self.name,
            ticker=ticker,
            timestamp=datetime.now(timezone.utc),
            direction="neutral",
            confidence=confidence,
            reasoning=reasoning,
            key_factors=factors,
            suggested_action="wait",
            suggested_position_size=max_position
        )
