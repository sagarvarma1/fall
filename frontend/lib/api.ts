const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ModelInfo {
  id: string;
  display_name: string;
  cost_per_image: number;
}

export interface ProviderModels {
  name: string;
  models: ModelInfo[];
}

export interface BenchmarkResultData {
  id: number;
  provider: string;
  model: string;
  model_display_name: string;
  image_url: string | null;
  latency_ms: number | null;
  cost: number | null;
  votes: number;
  error: string | null;
}

export interface BenchmarkData {
  id: number;
  prompt: string;
  created_at: string;
  results: BenchmarkResultData[];
}

export async function fetchModels(): Promise<
  Record<string, ProviderModels>
> {
  const res = await fetch(`${API_BASE}/api/models`);
  if (!res.ok) throw new Error("Failed to fetch models");
  return res.json();
}

export async function runBenchmark(
  prompt: string,
  models: { provider: string; model: string }[]
): Promise<BenchmarkData> {
  const res = await fetch(`${API_BASE}/api/benchmark`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, models }),
  });
  if (!res.ok) throw new Error("Benchmark failed");
  return res.json();
}

export async function fetchBenchmark(id: number): Promise<BenchmarkData> {
  const res = await fetch(`${API_BASE}/api/benchmark/${id}`);
  if (!res.ok) throw new Error("Benchmark not found");
  return res.json();
}

export async function fetchBenchmarks(): Promise<BenchmarkData[]> {
  const res = await fetch(`${API_BASE}/api/benchmarks`);
  if (!res.ok) throw new Error("Failed to fetch benchmarks");
  return res.json();
}

export async function vote(
  resultId: number
): Promise<{ id: number; votes: number }> {
  const res = await fetch(`${API_BASE}/api/vote/${resultId}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Vote failed");
  return res.json();
}
