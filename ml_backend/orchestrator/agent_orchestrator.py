
from typing import List, Dict, Any
import asyncio
from datetime import datetime, timezone

from agents.base_agent import BaseTradingAgent, AgentOpinion


class AgentOrchestrator:

    def __init__(self, agents: List[BaseTradingAgent]):
        self.agents = agents

    async def analyze_ticker(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> Dict:

        tasks = [
            agent.run_with_timeout(ticker, context)
            for agent in self.agents
        ]

        results = await asyncio.gather(
            *tasks,
            return_exceptions=True
        )

        valid_opinions = [
            result for result in results
            if isinstance(result, AgentOpinion)
        ]

        failed_agents = [
            str(result) for result in results
            if isinstance(result, Exception)
        ]

        final = self._synthesize(valid_opinions)

        return {
            "ticker": ticker,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "individual_opinions": [
                opinion.model_dump(mode="json")
                for opinion in valid_opinions
            ],
            "failed_agents": failed_agents,
            "final_recommendation": final,
            "debate_summary": self._generate_summary(valid_opinions)
        }

    def _synthesize(
        self,
        opinions: List[AgentOpinion]
    ) -> Dict:

        scores = {
            "bullish": 0.0,
            "bearish": 0.0,
            "neutral": 0.0
        }

        total_weight = 0.0

        # Risk manager does not vote on market direction
        directional_opinions = [
            opinion for opinion in opinions
            if opinion.agent_name.lower() not in (
                "riskmanager",
                "riskmanageragent",
                "risk_manager"
            )
            and opinion.confidence > 0
        ]

        for opinion in directional_opinions:

            weight = (
                opinion.weight *
                (opinion.confidence / 100)
            )

            if opinion.direction in scores and weight > 0:
                scores[opinion.direction] += weight
                total_weight += weight

        # Find risk manager separately
        risk_opinions = [
            opinion for opinion in opinions
            if opinion.agent_name.lower() in (
                "riskmanager",
                "riskmanageragent",
                "risk_manager"
            )
        ]

        risk_position = None

        if risk_opinions:
            risk_position = risk_opinions[0].suggested_position_size

        # No reliable directional opinions
        if total_weight <= 0:

            return {
                "direction": "neutral",
                "confidence": 0,
                "suggested_action": "wait",
                "suggested_position_size": 0,
                "bullish_score": 0,
                "bearish_score": 0,
                "neutral_score": 0,
                "reason": "No valid directional agent opinions available."
            }

        final_dir = max(scores, key=scores.get)

        confidence = int(
            (scores[final_dir] / total_weight) * 100
        )

        # Require a directional majority
        directional_weight = (
            scores["bullish"] + scores["bearish"]
        )

        if final_dir == "bullish":
            action = (
                "buy"
                if scores["bullish"] > scores["bearish"]
                and scores["bullish"] > scores["neutral"]
                else "wait"
            )

        elif final_dir == "bearish":
            action = (
                "sell"
                if scores["bearish"] > scores["bullish"]
                and scores["bearish"] > scores["neutral"]
                else "wait"
            )

        else:
            action = "wait"

        # Position size is zero unless risk data is available
        if risk_position is None or risk_position <= 0:
            position_size = 0.0
            action = "wait"

        elif action == "buy":
            position_size = risk_position * 100

        else:
            position_size = 0.0

        return {
            "direction": final_dir,
            "confidence": confidence,
            "suggested_action": action,
            "suggested_position_size": round(position_size, 2),
            "bullish_score": round(scores["bullish"], 3),
            "bearish_score": round(scores["bearish"], 3),
            "neutral_score": round(scores["neutral"], 3),
            "reason": "Weighted agent consensus with separate risk control."
        }

    def _generate_summary(
        self,
        opinions: List[AgentOpinion]
    ) -> str:

        if not opinions:
            return "No agent opinions available."

        lines = []

        for opinion in opinions:

            if opinion.direction == "bullish":
                emoji = "📈"
            elif opinion.direction == "bearish":
                emoji = "📉"
            else:
                emoji = "➖"

            lines.append(
                f"{emoji} {opinion.agent_name}: "
                f"{opinion.direction.upper()} "
                f"({opinion.confidence}%)"
            )

        return "\n".join(lines)
