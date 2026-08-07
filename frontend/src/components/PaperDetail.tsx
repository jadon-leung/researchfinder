"use client";

import { useEffect, useState } from "react";
import type { SearchResult } from "@/types";
import { SummaryPanel } from "./SummaryPanel";
import { SimilarPapers } from "./SimilarPapers";
import { isSaved, toggleSavedPaper } from "@/lib/savedPapers";

interface PaperDetailProps {
  result: SearchResult;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onNeedApiKey?: () => void;
  onSelectSimilar: (result: SearchResult) => void;
  onDelete: () => void;
  isDeleting?: boolean;
  onSavedChange?: () => void;
}

export function PaperDetail({
  result,
  index,
  total,
  onPrev,
  onNext,
  onNeedApiKey,
  onSelectSimilar,
  onDelete,
  isDeleting = false,
  onSavedChange,
}: PaperDetailProps) {
  const { paper, score, source } = result;
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isSaved(paper.arxiv_id));
  }, [paper.arxiv_id]);

  const handleToggleSave = () => {
    const newState = toggleSavedPaper(result);
    setSaved(newState);
    onSavedChange?.();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleDeleteClick = () => {
    if (window.confirm("Delete this paper from your index? This can't be undone.")) {
      onDelete();
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <div className="max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-line-strong bg-paper-raised px-3 py-1 font-mono text-xs text-ink-2">
              Paper {index + 1} of {total}
            </span>
            {source && (
              <span
                className={`rounded-full px-2.5 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-wider ${
                  source === "local"
                    ? "bg-accent-2-soft text-accent-2"
                    : "bg-accent-soft text-accent"
                }`}
              >
                {source === "local" ? "Indexed" : "arXiv"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleToggleSave}
              aria-label={saved ? "Remove from saved" : "Save paper"}
              title={saved ? "Remove from saved" : "Save for later"}
              className={`flex h-7 w-7 items-center justify-center rounded-[3px] border-2 transition-colors ${
                saved
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line-strong text-ink-2 hover:border-accent hover:text-accent"
              }`}
            >
              <svg
                className="h-3.5 w-3.5"
                fill={saved ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </button>
            {source === "local" && (
              <button
                onClick={handleDeleteClick}
                disabled={isDeleting}
                aria-label="Delete paper from index"
                title="Delete from index"
                className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-line-strong text-ink-2 transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
              >
                {isDeleting ? (
                  <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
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
                ) : (
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16"
                    />
                  </svg>
                )}
              </button>
            )}
            <button
              onClick={onPrev}
              disabled={index === 0}
              aria-label="Previous paper"
              className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-line-strong text-ink-2 transition-colors hover:border-ink hover:text-ink disabled:opacity-30 disabled:hover:border-line-strong disabled:hover:text-ink-2"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={onNext}
              disabled={index === total - 1}
              aria-label="Next paper"
              className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-line-strong text-ink-2 transition-colors hover:border-ink hover:text-ink disabled:opacity-30 disabled:hover:border-line-strong disabled:hover:text-ink-2"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <h1 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
          {paper.title}
        </h1>
        <p className="mt-3 font-mono text-sm text-ink-2">
          {paper.authors.map((a) => a.name).join(", ")}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-[3px] border border-line-strong px-2.5 py-1 font-mono text-xs text-ink-2">
            {formatDate(paper.published)}
          </span>
          <span className="rounded-[3px] border border-line-strong px-2.5 py-1 font-mono text-xs text-ink-2">
            {paper.arxiv_id}
          </span>
          {paper.categories.map((cat) => (
            <span
              key={cat}
              className={`rounded-[3px] px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-wide ${
                cat === paper.primary_category
                  ? "bg-ink text-paper"
                  : "border border-line-strong text-ink-2"
              }`}
            >
              {cat}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <a
            href={paper.arxiv_url || `https://arxiv.org/abs/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-[3px] border-2 border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            arXiv ↗
          </a>
          <a
            href={paper.pdf_url || `https://arxiv.org/pdf/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-[3px] border-2 border-ink bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Download PDF
          </a>
        </div>

        {score !== undefined && (
          <div className="mt-6 rounded-[4px] border border-accent-2 bg-accent-2-soft p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium uppercase tracking-wide text-accent-2">
                Relevance Score
              </span>
              <span className="font-mono text-lg font-bold text-accent-2">
                {Math.round(score * 100)}%
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/60">
              <div
                className="h-full rounded-full bg-accent-2 transition-all"
                style={{ width: `${score * 100}%` }}
              />
            </div>
          </div>
        )}

        <h2 className="mt-8 font-display text-lg font-semibold text-ink">
          Abstract
        </h2>
        <p className="mt-2 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-ink-2">
          {paper.abstract}
        </p>
      </div>

      <SummaryPanel
        arxivId={paper.arxiv_id}
        title={paper.title}
        abstract={paper.abstract}
        onNeedApiKey={onNeedApiKey}
      />

      <div className="max-w-3xl">
        <SimilarPapers arxivId={paper.arxiv_id} onSelect={onSelectSimilar} />
      </div>
    </div>
  );
}
