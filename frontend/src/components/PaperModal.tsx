"use client";

import { useEffect } from "react";
import type { Paper } from "@/types";
import { SummaryPanel } from "./SummaryPanel";

interface PaperModalProps {
  paper: Paper;
  onClose: () => void;
  onNeedApiKey?: () => void;
}

export function PaperModal({ paper, onClose, onNeedApiKey }: PaperModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [onClose]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-rise flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden
                   rounded-[4px] border-2 border-ink bg-paper-raised
                   shadow-[8px_8px_0_0_rgb(32_26_16)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink bg-paper-card p-6">
          <div className="min-w-0">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-ink-3">
              arXiv:{paper.arxiv_id}
            </span>
            <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-ink">
              {paper.title}
            </h2>
            <p className="mt-2 font-mono text-sm text-ink-2">
              {paper.authors.map((a) => a.name).join(", ")}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-[3px] border-2 border-ink bg-paper-raised p-1.5 transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-2">
            <span>Published {formatDate(paper.published)}</span>
            {paper.updated && (
              <>
                <span className="text-line-strong">·</span>
                <span>Updated {formatDate(paper.updated)}</span>
              </>
            )}
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {paper.categories.map((cat) => (
              <span
                key={cat}
                className={`rounded-[3px] px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-wide
                  ${
                    cat === paper.primary_category
                      ? "bg-ink text-paper"
                      : "border border-line-strong text-ink-2"
                  }`}
              >
                {cat}
              </span>
            ))}
          </div>

          <h3 className="font-display text-lg font-semibold text-ink">Abstract</h3>
          <p className="mt-2 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-ink-2">
            {paper.abstract}
          </p>

          <SummaryPanel
            title={paper.title}
            abstract={paper.abstract}
            onNeedApiKey={onNeedApiKey}
          />

          {paper.similarity_score !== undefined && (
            <div className="mt-6 rounded-[4px] border border-accent-2 bg-accent-2-soft p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium uppercase tracking-wide text-accent-2">
                  Relevance Score
                </span>
                <span className="font-mono text-lg font-bold text-accent-2">
                  {Math.round(paper.similarity_score * 100)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/60">
                <div
                  className="h-full rounded-full bg-accent-2 transition-all"
                  style={{ width: `${paper.similarity_score * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t-2 border-ink bg-paper-card p-5">
          <a
            href={paper.arxiv_url || `https://arxiv.org/abs/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-[3px] border-2 border-ink px-4 py-2 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            View on arXiv
          </a>
          <a
            href={paper.pdf_url || `https://arxiv.org/pdf/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-[3px] border-2 border-ink bg-accent px-4 py-2 font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Download PDF
          </a>
        </div>
      </div>
    </div>
  );
}
