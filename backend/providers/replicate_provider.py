import time
import replicate
from providers.base import Provider, GenerationResult


class ReplicateProvider(Provider):
    name = "Replicate"

    MODELS = [
        {"id": "black-forest-labs/flux-dev", "display_name": "Flux Dev", "cost_per_image": 0.03},
        {"id": "black-forest-labs/flux-schnell", "display_name": "Flux Schnell", "cost_per_image": 0.003},
    ]

    async def generate(self, prompt: str, model: str) -> GenerationResult:
        try:
            start = time.time()
            output = await replicate.async_run(
                model,
                input={"prompt": prompt, "aspect_ratio": "1:1"},
            )
            latency_ms = (time.time() - start) * 1000

            if isinstance(output, list):
                image_url = str(output[0])
            else:
                image_url = str(output)

            cost = self._get_cost(model)

            return GenerationResult(
                image_url=image_url,
                latency_ms=round(latency_ms, 0),
                cost=cost,
            )
        except Exception as e:
            latency_ms = (time.time() - start) * 1000
            return GenerationResult(
                image_url=None,
                latency_ms=round(latency_ms, 0),
                cost=None,
                error=str(e),
            )

    def get_available_models(self) -> list[dict]:
        return self.MODELS

    def _get_cost(self, model: str) -> float | None:
        for m in self.MODELS:
            if m["id"] == model:
                return m["cost_per_image"]
        return None
