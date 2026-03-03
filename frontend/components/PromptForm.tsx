"use client";

import { useEffect, useState } from "react";
import { fetchModels, ProviderModels } from "../lib/api";

interface ModelSelection {
  provider: string;
  model: string;
}

interface PromptFormProps {
  onSubmit: (prompt: string, models: ModelSelection[]) => void;
  loading: boolean;
}

export default function PromptForm({ onSubmit, loading }: PromptFormProps) {
  const [prompt, setPrompt] = useState("");
  const [providers, setProviders] = useState<Record<string, ProviderModels>>(
    {}
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchModels().then((data) => {
      setProviders(data);
      // Select all models by default
      const all = new Set<string>();
      for (const [providerKey, providerData] of Object.entries(data)) {
        for (const model of providerData.models) {
          all.add(`${providerKey}::${model.id}`);
        }
      }
      setSelected(all);
    });
  }, []);

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || selected.size === 0) return;
    const models = Array.from(selected).map((key) => {
      const [provider, ...rest] = key.split("::");
      return { provider, model: rest.join("::") };
    });
    onSubmit(prompt.trim(), models);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Prompt
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A sunset over a mountain lake, photorealistic..."
          rows={3}
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Models to compare
        </label>
        <div className="space-y-4">
          {Object.entries(providers).map(([providerKey, providerData]) => (
            <div key={providerKey}>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {providerData.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {providerData.models.map((model) => {
                  const key = `${providerKey}::${model.id}`;
                  const isSelected = selected.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggle(key)}
                      className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                        isSelected
                          ? "bg-blue-600/20 border-blue-500 text-blue-300"
                          : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-600"
                      }`}
                    >
                      {model.display_name}
                      <span className="ml-1.5 text-xs opacity-60">
                        ${model.cost_per_image}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !prompt.trim() || selected.size === 0}
        className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-3 rounded-lg transition-colors"
      >
        {loading ? "Running Benchmark..." : "Run Benchmark"}
      </button>
    </form>
  );
}
