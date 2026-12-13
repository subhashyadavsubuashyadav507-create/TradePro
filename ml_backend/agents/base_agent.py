
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List, Literal
import asyncio

from pydantic import BaseModel, Field, ConfigDict, field_validator


class AgentOpinion(BaseModel):

    model_config = ConfigDict(validate_assignment=True)

    agent_name: str
    ticker: str
    timestamp: datetime

    direction: Literal["bullish", "bearish", "neutral"]

    confidence: int = Field(ge=0, le=100)

    reasoning: str

    key_factors: List[str] = Field(default_factory=list)

    suggested_action: Optional[
        Literal["buy", "sell", "wait"]
    ] = "wait"

    suggested_position_size: Optional[float] = Field(
        default=0.0,
        ge=0.0,
        le=1.0
    )

    weight: float = Field(default=1.0, gt=0.0)

    @field_validator("timestamp")
    @classmethod
    def ensure_utc_timezone(cls, value):
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)


class BaseTradingAgent(ABC):

    def __init__(self, name: str, weight: float = 1.0):
        if weight <= 0:
            raise ValueError("Agent weight must be greater than zero")

        self.name = name
        self.weight = float(weight)

    @abstractmethod
    async def analyze(
        self,
        ticker: str,
        context: Dict[str, Any]
    ) -> AgentOpinion:
        pass

    async def run_with_timeout(
        self,
        ticker: str,
        context: Dict[str, Any],
        timeout: int = 5
    ) -> AgentOpinion:

        try:
            opinion = await asyncio.wait_for(
                self.analyze(ticker, context),
                timeout=timeout
            )

            # Ensure the agent's configured weight is included
            opinion.weight = self.weight

            return opinion

        except asyncio.TimeoutError:
            return AgentOpinion(
                agent_name=self.name,
                ticker=ticker,
                timestamp=datetime.now(timezone.utc),
                direction="neutral",
                confidence=0,
                reasoning="Analysis timed out.",
                key_factors=["Analysis timeout"],
                suggested_action="wait",
                suggested_position_size=0.0,
                weight=self.weight
            )
