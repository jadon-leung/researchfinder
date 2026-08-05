"use client";

import { useEffect } from "react";
import type { Paper } from "@/types";

interface PaperModalProps {
  paper: Paper;
  onClose: () => void;
}

export function PaperModal({ paper, onClose }: PaperModalProps) {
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{paper.title}</h2>
            <p className="mt-2 text-gray-600">
              {paper.authors.map((a) => a.name).join(", ")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-6 h-6 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="text-sm font-medium text-gray-500">
              Published: {formatDate(paper.published)}
            </span>
            {paper.updated && (
              <>
                <span className="text-gray-300">•</span>
                <span className="text-sm font-medium text-gray-500">
                  Updated: {formatDate(paper.updated)}
                </span>
              </>
            )}
            <span className="text-gray-300">•</span>
            <span className="text-sm font-mono text-gray-500">
              arXiv:{paper.arxiv_id}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {paper.categories.map((cat) => (
              <span
                key={cat}
                className={`text-sm px-3 py-1 rounded-lg font-medium
                  ${cat === paper.primary_category
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-600"
                  }`}
              >
                {cat}
              </span>
            ))}
          </div>

          <div className="prose prose-gray max-w-none">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Abstract
            </h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {paper.abstract}
            </p>
          </div>

          {paper.similarity_score !== undefined && (
            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-700">
                  Relevance Score
                </span>
                <span className="text-lg font-bold text-blue-700">
                  {Math.round(paper.similarity_score * 100)}%
                </span>
              </div>
              <div className="mt-2 h-2 bg-blue-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all"
                  style={{ width: `${paper.similarity_score * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3">
          <a
            href={paper.arxiv_url || `https://arxiv.org/abs/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg 
                       transition-colors font-medium flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            View on arXiv
          </a>
          <a
            href={paper.pdf_url || `https://arxiv.org/pdf/${paper.arxiv_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 
                       rounded-lg transition-colors font-medium flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download PDF
          </a>
        </div>
      </div>
    </div>
  );
}
