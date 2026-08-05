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

  const truncateAbstract = (text: string, maxLength: number = 300) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trim() + "...";
  };

  return (
    <div
      className="bg-white rounded-xl border border-gray-200 p-6 
                 hover:shadow-lg hover:border-blue-200 transition-all duration-200
                 cursor-pointer group"
      onClick={() => onSelect?.(paper)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 
                         transition-colors line-clamp-2">
            {paper.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span className="font-medium">
              {paper.authors.slice(0, 3).map((a) => a.name).join(", ")}
              {paper.authors.length > 3 && ` +${paper.authors.length - 3} more`}
            </span>
            <span className="text-gray-400">•</span>
            <span>{formatDate(paper.published)}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          {score !== undefined && (
            <div className="flex items-center gap-1.5">
              <div
                className="h-2 w-16 bg-gray-100 rounded-full overflow-hidden"
                title={`Relevance: ${Math.round(score * 100)}%`}
              >
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                  style={{ width: `${score * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-gray-500">
                {Math.round(score * 100)}%
              </span>
            </div>
          )}

          {source && (
            <span
              className={`text-xs px-2 py-1 rounded-full font-medium
                ${source === "local"
                  ? "bg-green-100 text-green-700"
                  : "bg-orange-100 text-orange-700"
                }`}
            >
              {source === "local" ? "Indexed" : "arXiv"}
            </span>
          )}
        </div>
      </div>

      <p className="mt-4 text-gray-600 text-sm leading-relaxed">
        {truncateAbstract(paper.abstract)}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {paper.primary_category && (
          <span className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg font-medium">
            {paper.primary_category}
          </span>
        )}
        {paper.categories.slice(0, 3).map((cat) =>
          cat !== paper.primary_category ? (
            <span
              key={cat}
              className="text-xs px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg"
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
          className="text-sm font-medium text-blue-600 hover:text-blue-800 
                     flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          PDF
        </a>

        <a
          href={paper.arxiv_url || `https://arxiv.org/abs/${paper.arxiv_id}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-sm font-medium text-gray-600 hover:text-gray-800 
                     flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
          arXiv
        </a>
      </div>
    </div>
  );
}
