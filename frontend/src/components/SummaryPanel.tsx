"use client";

import { useState } from "react";
import { summarizePaper, hasApiKey } from "@/lib/llm";

interface SummaryPanelProps {
  title: string;
  abstract: string;
  onNeedApiKey?: () => void;
}

type SummaryType = "summary" | "key_insights" | "eli5";

export function SummaryPanel({ title, abstract, onNeedApiKey }: SummaryPanelProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<SummaryType>("summary");

  const handleSummarize = async (type: SummaryType) => {
    if (!hasApiKey()) {
      onNeedApiKey?.();
      return;
    }

    setActiveType(type);
    setIsLoading(true);
    setError(null);
    setSummary(null);

    try {
      const result = await summarizePaper({ title, abstract, type });
      setSummary(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate summary");
    } finally {
      setIsLoading(false);
    }
  };

  const hasKey = hasApiKey();

  return (
    <div className="mt-6 border-t border-gray-100 pt-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          AI Summary
        </h4>
        {!hasKey && (
          <button
            onClick={onNeedApiKey}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Add API Key
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => handleSummarize("summary")}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${activeType === "summary" && summary
              ? "bg-purple-100 text-purple-700 border-2 border-purple-300"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent"
            } disabled:opacity-50`}
        >
          Summary
        </button>
        <button
          onClick={() => handleSummarize("key_insights")}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${activeType === "key_insights" && summary
              ? "bg-purple-100 text-purple-700 border-2 border-purple-300"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent"
            } disabled:opacity-50`}
        >
          Key Insights
        </button>
        <button
          onClick={() => handleSummarize("eli5")}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${activeType === "eli5" && summary
              ? "bg-purple-100 text-purple-700 border-2 border-purple-300"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent"
            } disabled:opacity-50`}
        >
          ELI5
        </button>
      </div>

      {isLoading && (
        <div className="bg-purple-50 rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
            </div>
            <div>
              <p className="font-medium text-purple-900">Generating {activeType.replace("_", " ")}...</p>
              <p className="text-sm text-purple-700">This may take a few seconds</p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium text-red-900">Error</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {summary && !isLoading && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-5">
          <div className="prose prose-sm prose-purple max-w-none">
            <div className="text-gray-800 whitespace-pre-wrap leading-relaxed">
              {summary}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-purple-100 flex items-center justify-between">
            <span className="text-xs text-purple-600">
              Generated by AI • May contain inaccuracies
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(summary)}
              className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </button>
          </div>
        </div>
      )}

      {!summary && !isLoading && !error && (
        <div className="bg-gray-50 rounded-xl p-6 text-center">
          <svg className="w-10 h-10 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <p className="text-gray-600 text-sm">
            {hasKey
              ? "Click a button above to generate an AI summary"
              : "Add your API key to enable AI summaries"}
          </p>
        </div>
      )}
    </div>
  );
}
