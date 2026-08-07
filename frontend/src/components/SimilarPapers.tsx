"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { SearchResult } from "@/types";

interface SimilarPapersProps {
  arxivId: string;
  onSelect: (result: SearchResult) => void;
}

export function SimilarPapers({ arxivId, onSelect }: SimilarPapersProps) {
  const [items, setItems] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .getSimilarPapers(arxivId, 6)
      .then((res) => {
        if (!cancelled) setItems(res.similar);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load similar papers");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [arxivId]);

  return (
    <div className="mt-8 border-t-2 border-dashed border-line pt-6">
      <h2 className="mb-4 font-display text-lg font-semibold text-ink">
        Similar Papers
      </h2>

      {loading && (
        <div className="space-y-2.5">
          <div className="skeleton-line h-14 w-full rounded-[4px]" />
          <div className="skeleton-line h-14 w-full rounded-[4px]" />
          <div className="skeleton-line h-14 w-full rounded-[4px]" />
        </div>
      )}

      {!loading && error && <p className="text-sm text-accent">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="font-mono text-xs text-ink-3">
          No similar papers found yet — try indexing more papers from arXiv.
        </p>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="space-y-2.5">
          {items.map((r) => (
            <button
              key={r.paper.arxiv_id}
              type="button"
              onClick={() => onSelect(r)}
              className="card-lift flex w-full items-center justify-between gap-3 rounded-[4px] border-2 border-ink bg-paper-card px-4 py-3 text-left shadow-[3px_3px_0_0_rgb(32_26_16)] transition-shadow hover:shadow-[5px_5px_0_0_rgb(32_26_16)]"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{r.paper.title}</p>
                <p className="mt-0.5 truncate font-mono text-xs text-ink-2">
                  {r.paper.authors.slice(0, 2).map((a) => a.name).join(", ")}
                  {r.paper.authors.length > 2 && ` +${r.paper.authors.length - 2}`}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-ink-2">
                {Math.round(r.score * 100)}%
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
