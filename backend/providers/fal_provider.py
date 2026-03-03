import time
import fal_client
from providers.base import Provider, GenerationResult


class FalProvider(Provider):
    name = "fal.ai"

    MODELS = [
        {"id": "fal-ai/flux/dev", "display_name": "Flux Dev", "cost_per_image": 0.025},
        {"id": "fal-ai/fast-sdxl", "display_name": "Fast SDXL", "cost_per_image": 0.01},
        {"id": "fal-ai/flux/schnell", "display_name": "Flux Schnell", "cost_per_image": 0.003},
    ]

    async def generate(self, prompt: str, model: str) -> GenerationResult:
        try:
            start = time.time()
            result = await fal_client.subscribe_async(
                model,
                arguments={"prompt": prompt, "image_size": "square_hd"},
            )
            latency_ms = (time.time() - start) * 1000

            image_url = result["images"][0]["url"]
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
