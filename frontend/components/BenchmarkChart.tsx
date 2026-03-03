"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { BenchmarkResultData } from "../lib/api";

interface BenchmarkChartProps {
  results: BenchmarkResultData[];
}

const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

export default function BenchmarkChart({ results }: BenchmarkChartProps) {
  const successResults = results.filter((r) => r.image_url && !r.error);

  if (successResults.length === 0) return null;

  const latencyData = successResults.map((r) => ({
    name: `${r.provider}\n${r.model_display_name}`,
    value: r.latency_ms ? r.latency_ms / 1000 : 0,
  }));

  const costData = successResults.map((r) => ({
    name: `${r.provider}\n${r.model_display_name}`,
    value: r.cost ?? 0,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
        <h3 className="text-sm font-medium text-gray-400 mb-4">
          Latency (seconds)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={latencyData} layout="vertical">
            <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fill: "#9ca3af", fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                background: "#1f2937",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#f3f4f6",
              }}
              formatter={(value: number) => [`${value.toFixed(1)}s`, "Latency"]}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {latencyData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
        <h3 className="text-sm font-medium text-gray-400 mb-4">
          Cost per image ($)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={costData} layout="vertical">
            <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fill: "#9ca3af", fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                background: "#1f2937",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#f3f4f6",
              }}
              formatter={(value: number) => [
                `$${value.toFixed(3)}`,
                "Cost",
              ]}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {costData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
