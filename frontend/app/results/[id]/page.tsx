"use client";

import { useEffect, useState, use } from "react";
import { fetchBenchmark, BenchmarkData } from "../../../lib/api";
import ResultGrid from "../../../components/ResultGrid";
import BenchmarkChart from "../../../components/BenchmarkChart";

export default function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [benchmark, setBenchmark] = useState<BenchmarkData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBenchmark(Number(id))
      .then(setBenchmark)
      .catch(() => setError("Benchmark not found"));
  }, [id]);

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!benchmark) {
    return (
      <div className="text-center py-20">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">
          Benchmark #{benchmark.id}
        </h1>
        <p className="text-gray-400">
          Prompt: &ldquo;{benchmark.prompt}&rdquo;
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {new Date(benchmark.created_at).toLocaleString()}
        </p>
      </div>

      <BenchmarkChart results={benchmark.results} />
      <ResultGrid results={benchmark.results} />
    </div>
  );
}
