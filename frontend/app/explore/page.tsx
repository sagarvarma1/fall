"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchBenchmarks, BenchmarkData } from "../../lib/api";

export default function ExplorePage() {
  const [benchmarks, setBenchmarks] = useState<BenchmarkData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBenchmarks()
      .then(setBenchmarks)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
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
          Explore Benchmarks
        </h1>
        <p className="text-gray-400">Browse past benchmark results.</p>
      </div>

      {benchmarks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No benchmarks yet.</p>
          <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm">
            Run your first benchmark
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {benchmarks.map((b) => {
            const successCount = b.results.filter(
              (r) => r.image_url && !r.error
            ).length;
            const thumbnail = b.results.find((r) => r.image_url)?.image_url;
            return (
              <Link
                key={b.id}
                href={`/results/${b.id}`}
                className="block bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
              >
                <div className="flex gap-4 items-center">
                  {thumbnail && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbnail}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">
                      &ldquo;{b.prompt}&rdquo;
                    </p>
                    <div className="flex gap-4 text-xs text-gray-400 mt-1">
                      <span>{successCount} models compared</span>
                      <span>
                        {new Date(b.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
