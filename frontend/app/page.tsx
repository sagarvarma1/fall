"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PromptForm from "../components/PromptForm";
import ResultGrid from "../components/ResultGrid";
import BenchmarkChart from "../components/BenchmarkChart";
import { runBenchmark, BenchmarkData } from "../lib/api";

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BenchmarkData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (
    prompt: string,
    models: { provider: string; model: string }[]
  ) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await runBenchmark(prompt, models);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          AI Image Benchmark
        </h1>
        <p className="text-gray-400">
          Compare image generation models across providers. Same prompt, side by
          side.
        </p>
      </div>

      <PromptForm onSubmit={handleSubmit} loading={loading} />

      {error && (
        <div className="bg-red-950/30 border border-red-900/50 rounded-lg p-4 text-red-400">
          {error}
        </div>
      )}

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-blue-500" />
          <p className="mt-4 text-gray-400">
            Running benchmark across all selected models...
          </p>
        </div>
      )}

      {result && (
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold mb-1">Results</h2>
            <p className="text-sm text-gray-400">
              Prompt: &ldquo;{result.prompt}&rdquo;
            </p>
            <button
              onClick={() => router.push(`/results/${result.id}`)}
              className="text-sm text-blue-400 hover:text-blue-300 mt-1"
            >
              Permalink to this benchmark
            </button>
          </div>

          <BenchmarkChart results={result.results} />
          <ResultGrid results={result.results} />
        </div>
      )}
    </div>
  );
}
