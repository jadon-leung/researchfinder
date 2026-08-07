"use client";

import { useEffect, useState } from "react";
import type { DetailType } from "@/lib/llm";
import { getSummary } from "@/lib/summaryCache";
import { FormattedSummary } from "./FormattedSummary";

interface SummaryDetailModalProps {
  arxivId: string;
  title: string;
  abstract: string;
  type: DetailType;
  label: string;
  onClose: () => void;
}

export function SummaryDetailModal({
  arxivId,
  title,
  abstract,
  type,
  label,
  onClose,
}: SummaryDetailModalProps) {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setText(null);

    getSummary({ arxivId, title, abstract, type, detail: true })
      .then((result) => {
        if (!cancelled) setText(result);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to generate");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [arxivId, title, abstract, type]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-rise w-full max-w-lg overflow-hidden rounded-[4px] border-2 border-ink bg-paper-raised shadow-[8px_8px_0_0_rgb(32_26_16)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b-2 border-ink bg-paper-card p-5">
          <h2 className="font-display text-lg font-semibold text-ink">{label}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-[3px] border-2 border-ink bg-paper-raised p-1.5 transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="space-y-2.5">
              <div className="skeleton-line w-full" />
              <div className="skeleton-line w-full" />
              <div className="skeleton-line w-[85%]" />
              <div className="skeleton-line w-3/5" />
            </div>
          )}

          {error && <p className="text-sm text-accent">{error}</p>}

          {text && <FormattedSummary text={text} asList />}
        </div>
      </div>
    </div>
  );
}
