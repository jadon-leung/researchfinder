"use client";

import { useState, FormEvent } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
  initialQuery?: string;
}

const EXAMPLES = [
  "attention mechanisms",
  "graph neural networks",
  "diffusion models",
  "reinforcement learning from human feedback",
];

export function SearchBar({
  onSearch,
  isLoading = false,
  initialQuery = "",
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="w-full max-w-2xl">
      <form onSubmit={handleSubmit}>
        <div
          className="flex items-center gap-2 rounded-[4px] border-2 border-ink bg-paper-raised
                     pl-5 pr-2 py-2 transition-shadow duration-200
                     shadow-[5px_5px_0_0_rgb(32_26_16)]
                     focus-within:shadow-[7px_7px_0_0_rgb(224_69_28)]
                     focus-within:-translate-x-0.5 focus-within:-translate-y-0.5"
        >
          <svg
            className="w-5 h-5 shrink-0 text-ink-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by meaning — try “transformer attention”…"
            className="w-full bg-transparent py-2.5 text-[1.05rem] text-ink
                       placeholder:text-ink-3 outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="shrink-0 rounded-[3px] bg-accent px-5 py-2.5 font-semibold text-accent-ink
                       transition-colors duration-150 hover:bg-accent-hover
                       disabled:bg-ink-3 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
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
                <span className="hidden sm:inline">Searching</span>
              </span>
            ) : (
              "Search"
            )}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 px-1 font-mono text-xs text-ink-3">
        <span>TRY:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              setQuery(ex);
              onSearch(ex);
            }}
            className="rounded-full border border-line-strong px-3 py-1 text-ink-2
                       transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
