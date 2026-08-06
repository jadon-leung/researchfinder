"use client";

import { useState } from "react";
import { api } from "@/lib/api";

interface FetchPapersProps {
  onFetched?: () => void;
}

const POPULAR_CATEGORIES = [
  { id: "cs.AI", name: "Artificial Intelligence" },
  { id: "cs.LG", name: "Machine Learning" },
  { id: "cs.CL", name: "Computation & Language" },
  { id: "cs.CV", name: "Computer Vision" },
  { id: "cs.NE", name: "Neural & Evolutionary" },
  { id: "stat.ML", name: "Statistics ML" },
];

export function FetchPapers({ onFetched }: FetchPapersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [maxResults, setMaxResults] = useState(50);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const handleFetch = async () => {
    if (!query && !category) {
      setMessage({ type: "error", text: "Please enter a query or select a category" });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await api.fetchPapers({
        query: query || undefined,
        category: category || undefined,
        maxResults,
      });

      setMessage({ type: "success", text: result.message });
      onFetched?.();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to fetch papers",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-ink-2 underline decoration-line-strong decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
      >
        + Fetch papers from arXiv
      </button>
    );
  }

  return (
    <div className="w-full max-w-md rounded-[4px] border-2 border-ink bg-paper-raised p-6 shadow-[5px_5px_0_0_rgb(32_26_16)]">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-ink">
          Fetch from arXiv
        </h3>
        <button
          onClick={() => setIsOpen(false)}
          aria-label="Close"
          className="rounded-[3px] p-1 text-ink-2 transition-colors hover:bg-ink hover:text-paper"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-2">
            Query <span className="text-ink-3 normal-case">(optional)</span>
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., transformer, attention"
            className="w-full rounded-[3px] border-2 border-line-strong bg-paper px-3.5 py-2 text-sm text-ink outline-none placeholder:text-ink-3 focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-2">
            Category <span className="text-ink-3 normal-case">(optional)</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-[3px] border-2 border-line-strong bg-paper px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
          >
            <option value="">All categories</option>
            {POPULAR_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.id} — {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 flex justify-between font-mono text-xs uppercase tracking-wide text-ink-2">
            <span>Max results</span>
            <span className="text-accent">{maxResults}</span>
          </label>
          <input
            type="range"
            min="10"
            max="200"
            step="10"
            value={maxResults}
            onChange={(e) => setMaxResults(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </div>

        {message && (
          <div
            className={`rounded-[3px] border p-3 font-mono text-xs ${
              message.type === "success"
                ? "border-accent-2 bg-accent-2-soft text-accent-2"
                : "border-accent bg-accent-soft text-accent"
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          onClick={handleFetch}
          disabled={isLoading || (!query && !category)}
          className="flex w-full items-center justify-center gap-2 rounded-[3px] border-2 border-ink bg-accent py-2.5 font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:border-line-strong disabled:bg-line disabled:text-ink-3"
        >
          {isLoading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Fetching…
            </>
          ) : (
            "Fetch & index papers"
          )}
        </button>
      </div>
    </div>
  );
}
