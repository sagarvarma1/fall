import asyncio
from contextlib import asynccontextmanager

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import engine, get_db, Base
from models import Benchmark, BenchmarkResult
from providers.fal_provider import FalProvider
from providers.replicate_provider import ReplicateProvider


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="AI Benchmark Dashboard", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PROVIDERS = {
    "fal": FalProvider(),
    "replicate": ReplicateProvider(),
}


# --- Schemas ---


class ModelSelection(BaseModel):
    provider: str  # "fal" or "replicate"
    model: str  # model ID


class BenchmarkRequest(BaseModel):
    prompt: str
    models: list[ModelSelection]


# --- Routes ---


@app.get("/api/models")
def list_models():
    """Return all available models grouped by provider."""
    result = {}
    for key, provider in PROVIDERS.items():
        result[key] = {
            "name": provider.name,
            "models": provider.get_available_models(),
        }
    return result


@app.post("/api/benchmark")
async def run_benchmark(req: BenchmarkRequest, db: Session = Depends(get_db)):
    """Run a benchmark: send the same prompt to multiple models in parallel."""
    if not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    if not req.models:
        raise HTTPException(status_code=400, detail="Select at least one model")

    benchmark = Benchmark(prompt=req.prompt.strip())
    db.add(benchmark)
    db.commit()
    db.refresh(benchmark)

    async def run_single(selection: ModelSelection):
        provider = PROVIDERS.get(selection.provider)
        if not provider:
            return None
        display_name = selection.model
        for m in provider.get_available_models():
            if m["id"] == selection.model:
                display_name = m["display_name"]
                break
        result = await provider.generate(req.prompt.strip(), selection.model)
        return BenchmarkResult(
            benchmark_id=benchmark.id,
            provider=provider.name,
            model=selection.model,
            model_display_name=display_name,
            image_url=result.image_url,
            latency_ms=result.latency_ms,
            cost=result.cost,
            votes=0,
            error=result.error,
        )

    tasks = [run_single(m) for m in req.models]
    results = await asyncio.gather(*tasks)

    for r in results:
        if r:
            db.add(r)
    db.commit()

    db.refresh(benchmark)
    return _serialize_benchmark(benchmark)


@app.get("/api/benchmark/{benchmark_id}")
def get_benchmark(benchmark_id: int, db: Session = Depends(get_db)):
    """Get a single benchmark with all its results."""
    benchmark = db.query(Benchmark).filter(Benchmark.id == benchmark_id).first()
    if not benchmark:
        raise HTTPException(status_code=404, detail="Benchmark not found")
    return _serialize_benchmark(benchmark)


@app.get("/api/benchmarks")
def list_benchmarks(limit: int = 20, db: Session = Depends(get_db)):
    """List recent benchmarks."""
    benchmarks = (
        db.query(Benchmark)
        .order_by(Benchmark.created_at.desc())
        .limit(limit)
        .all()
    )
    return [_serialize_benchmark(b) for b in benchmarks]


@app.post("/api/vote/{result_id}")
def vote(result_id: int, db: Session = Depends(get_db)):
    """Increment vote count for a benchmark result."""
    result = db.query(BenchmarkResult).filter(BenchmarkResult.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    result.votes += 1
    db.commit()
    return {"id": result.id, "votes": result.votes}


def _serialize_benchmark(benchmark: Benchmark) -> dict:
    return {
        "id": benchmark.id,
        "prompt": benchmark.prompt,
        "created_at": benchmark.created_at.isoformat() if benchmark.created_at else None,
        "results": [
            {
                "id": r.id,
                "provider": r.provider,
                "model": r.model,
                "model_display_name": r.model_display_name,
                "image_url": r.image_url,
                "latency_ms": r.latency_ms,
                "cost": r.cost,
                "votes": r.votes,
                "error": r.error,
            }
            for r in benchmark.results
        ],
    }
