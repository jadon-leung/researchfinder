"use client";

import type { SearchResult } from "@/types";

interface ResultsListProps {
  results: SearchResult[];
  query: string;
  queryTimeMs: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function ResultsList({
  results,
  query,
  queryTimeMs,
  selectedIndex,
  onSelect,
}: ResultsListProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 border-b-2 border-ink bg-paper-card px-4 py-3">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[0.65rem] uppercase tracking-widest text-ink-3">
            Results
          </p>
          <span className="font-mono text-[0.65rem] text-ink-3">
            {queryTimeMs.toFixed(0)}ms
          </span>
        </div>
        <p className="mt-0.5 truncate font-display text-base font-semibold text-ink">
          {query}
        </p>
        <p className="mt-0.5 font-mono text-xs text-ink-2">
          {results.length} paper{results.length === 1 ? "" : "s"} · ranked by
          relevance
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {results.map((result, i) => {
          const isActive = i === selectedIndex;
          const pct = Math.round(result.score * 100);
          return (
            <button
              key={result.paper.arxiv_id}
              onClick={() => onSelect(i)}
              className={`block w-full border-b border-line px-4 py-3 text-left transition-colors ${
                isActive ? "bg-ink" : "hover:bg-paper-card"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[0.7rem]">
                <span className={isActive ? "text-paper/55" : "text-ink-3"}>
                  #{i + 1}
                </span>
                <span className={isActive ? "text-paper" : "text-ink-2"}>
                  {pct}%
                </span>
              </div>
              <p
                className={`mt-1 line-clamp-2 text-sm font-medium leading-snug ${
                  isActive ? "text-paper" : "text-ink"
                }`}
              >
                {result.paper.title}
              </p>
              <div
                className={`mt-2 h-1 overflow-hidden rounded-full ${
                  isActive ? "bg-paper/25" : "bg-line"
                }`}
              >
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
