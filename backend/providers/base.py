from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class GenerationResult:
    image_url: str | None
    latency_ms: float
    cost: float | None
    error: str | None = None


class Provider(ABC):
    name: str

    @abstractmethod
    async def generate(self, prompt: str, model: str) -> GenerationResult:
        pass

    @abstractmethod
    def get_available_models(self) -> list[dict]:
        """Return list of {id, display_name, cost_per_image}."""
        pass
