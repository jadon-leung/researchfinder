"use client";

import type { Paper } from "@/types";

interface PaperCardProps {
  paper: Paper;
  score?: number;
  source?: "local" | "arxiv";
  onSelect?: (paper: Paper) => void;
}

export function PaperCard({ paper, score, source, onSelect }: PaperCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const truncateAbstract = (text: string, maxLength: number = 280) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trim() + "…";
  };

  return (
    <div
      className="card-lift group relative flex cursor-pointer gap-0 overflow-hidden
                 rounded-[4px] border-2 border-ink bg-paper-card
                 shadow-[3px_3px_0_0_rgb(32_26_16)] hover:shadow-[6px_6px_0_0_rgb(32_26_16)]"
      onClick={() => onSelect?.(paper)}
    >
      <div
        className={`w-1.5 shrink-0 ${
          source === "local" ? "bg-accent-2" : "bg-accent"
        }`}
      />

      <div className="flex-1 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-accent line-clamp-2">
              {paper.title}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-ink-2">
              <span>
                {paper.authors.slice(0, 3).map((a) => a.name).join(", ")}
                {paper.authors.length > 3 && ` +${paper.authors.length - 3}`}
              </span>
              <span className="text-line-strong">·</span>
              <span>{formatDate(paper.published)}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            {source && (
              <span
                className={`rounded-full px-2.5 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-wider
                  ${
                    source === "local"
                      ? "bg-accent-2-soft text-accent-2"
                      : "bg-accent-soft text-accent"
                  }`}
              >
                {source === "local" ? "Indexed" : "arXiv"}
              </span>
            )}

            {score !== undefined && (
              <div className="flex items-center gap-1.5" title={`Relevance: ${Math.round(score * 100)}%`}>
                <span className="font-mono text-xs font-medium text-ink-2">
                  {Math.round(score * 100)}%
                </span>
                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${score * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-2">
          {truncateAbstract(paper.abstract)}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-line pt-4">
          {paper.primary_category && (
            <span className="rounded-[3px] bg-ink px-2 py-0.5 font-mono text-[0.65rem] font-medium uppercase tracking-wider text-paper">
              {paper.primary_category}
            </span>
          )}
          {paper.categories.slice(0, 3).map((cat) =>
            cat !== paper.primary_category ? (
              <span
                key={cat}
                className="rounded-[3px] border border-line-strong px-2 py-0.5 font-mono text-[0.65rem] text-ink-2"
              >
                {cat}
              </span>
            ) : null
          )}

          <div className="flex-1" />

          <a
            href={paper.pdf_url || `https://arxiv.org/pdf/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 font-mono text-xs font-medium text-ink-2 underline decoration-line-strong decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            PDF ↗
          </a>

          <a
            href={paper.arxiv_url || `https://arxiv.org/abs/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 font-mono text-xs font-medium text-ink-2 underline decoration-line-strong decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            arXiv ↗
          </a>
        </div>
      </div>
    </div>
  );
}
