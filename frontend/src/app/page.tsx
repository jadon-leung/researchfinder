"use client";

import { useState, useEffect } from "react";
import {
  SearchBar,
  ResultsList,
  PaperDetail,
  FetchPapers,
  Settings,
} from "@/components";
import { api } from "@/lib/api";
import { hasApiKey } from "@/lib/llm";
import { prefetchSummaries } from "@/lib/summaryCache";
import { getSavedCount, getSavedPapers } from "@/lib/savedPapers";
import type { SearchResult, StatsResponse } from "@/types";

const EXAMPLES = [
  "attention mechanisms",
  "graph neural networks",
  "diffusion models",
  "reinforcement learning from human feedback",
];

export default function Home() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [searchMeta, setSearchMeta] = useState<{
    query: string;
    total: number;
    queryTimeMs: number;
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [keyPresent, setKeyPresent] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewMode, setViewMode] = useState<"search" | "saved">("search");
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    setKeyPresent(hasApiKey());
  }, [settingsOpen]);

  const loadStats = async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (e) {
      console.error("Failed to load stats:", e);
    }
  };

  const refreshSavedCount = () => {
    setSavedCount(getSavedCount());
  };

  useEffect(() => {
    loadStats();
    refreshSavedCount();
  }, []);

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setSearchMeta(null);
    setViewMode("search");

    try {
      const response = await api.search(query, { limit: 30 });
      setResults(response.results);
      setSelectedIndex(0);
      setSearchMeta({
        query: response.query,
        total: response.total,
        queryTimeMs: response.query_time_ms,
      });

      const first = response.results[0]?.paper;
      if (first && hasApiKey()) {
        prefetchSummaries({
          arxivId: first.arxiv_id,
          title: first.title,
          abstract: first.abstract,
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewSaved = () => {
    const saved = getSavedPapers();
    setError(null);
    setResults(saved);
    setSelectedIndex(0);
    setSearchMeta({ query: "Saved Papers", total: saved.length, queryTimeMs: 0 });
    setViewMode("saved");
  };

  const handleSelectSimilar = (result: SearchResult) => {
    const existingIndex = results.findIndex(
      (r) => r.paper.arxiv_id === result.paper.arxiv_id
    );
    if (existingIndex !== -1) {
      setSelectedIndex(existingIndex);
      return;
    }
    const insertAt = selectedIndex + 1;
    const next = [...results.slice(0, insertAt), result, ...results.slice(insertAt)];
    setResults(next);
    setSelectedIndex(insertAt);
  };

  const handleDeletePaper = async () => {
    const target = results[selectedIndex];
    if (!target) return;

    setIsDeleting(true);
    setError(null);

    try {
      await api.deletePaper(target.paper.arxiv_id);
      const next = results.filter((_, i) => i !== selectedIndex);
      setResults(next);
      setSelectedIndex((i) => Math.min(i, Math.max(0, next.length - 1)));
      loadStats();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete paper");
    } finally {
      setIsDeleting(false);
    }
  };

  const selected = results[selectedIndex];

  return (
    <div className="flex h-screen flex-col">
      <header className="z-30 shrink-0 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5 sm:gap-4">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-ink bg-accent font-mono text-xs font-bold text-accent-ink">
              R
            </div>
            <span className="hidden font-display text-base font-semibold text-ink md:inline">
              Research Finder
            </span>
          </div>

          <div className="hidden h-6 w-px shrink-0 bg-line-strong sm:block" />

          <div className="min-w-0 max-w-xl flex-1">
            <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {stats && (
              <span className="hidden items-center gap-1.5 rounded-full border border-line-strong px-2.5 py-1 font-mono text-[0.7rem] text-ink-2 lg:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-2" />
                {stats.indexed_papers.toLocaleString()} indexed
              </span>
            )}

            <button
              onClick={handleViewSaved}
              aria-label="View saved papers"
              title="View saved papers"
              className={`relative flex h-8 w-8 items-center justify-center rounded-[3px] border-2 transition-colors ${
                viewMode === "saved"
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong text-ink-2 hover:border-ink hover:text-ink"
              }`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
              {savedCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-paper bg-accent px-1 font-mono text-[0.6rem] leading-none text-accent-ink">
                  {savedCount}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setIndexOpen((o) => !o)}
                aria-label="Index papers from arXiv"
                title="Index papers from arXiv"
                className={`flex h-8 w-8 items-center justify-center rounded-[3px] border-2 transition-colors ${
                  indexOpen
                    ? "border-ink bg-ink text-paper"
                    : "border-line-strong text-ink-2 hover:border-ink hover:text-ink"
                }`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              </button>

              {indexOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIndexOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-40 mt-2">
                    <FetchPapers
                      onFetched={loadStats}
                      onClose={() => setIndexOpen(false)}
                    />
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
              title={keyPresent ? "AI summaries enabled" : "Add API key for AI summaries"}
              className="relative flex h-8 w-8 items-center justify-center rounded-[3px] border-2 border-line-strong text-ink-2 transition-colors hover:border-ink hover:text-ink"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {keyPresent && (
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-paper bg-accent-2" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        {error && (
          <div className="mx-auto mt-6 max-w-2xl rounded-[4px] border-2 border-accent bg-accent-soft px-5 py-3 text-center text-sm font-medium text-accent">
            {error}
          </div>
        )}

        {!error && results.length > 0 && searchMeta && selected && (
          <div className="flex h-full flex-col lg:flex-row">
            <aside className="w-full shrink-0 overflow-y-auto border-b-2 border-ink lg:h-full lg:w-[340px] lg:border-b-0 lg:border-r-2">
              <ResultsList
                results={results}
                query={searchMeta.query}
                queryTimeMs={searchMeta.queryTimeMs}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
              />
            </aside>
            <section className="min-h-0 flex-1 overflow-y-auto">
              <PaperDetail
                result={selected}
                index={selectedIndex}
                total={results.length}
                onPrev={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setSelectedIndex((i) => Math.min(results.length - 1, i + 1))
                }
                onNeedApiKey={() => setSettingsOpen(true)}
                onSelectSimilar={handleSelectSimilar}
                onDelete={handleDeletePaper}
                isDeleting={isDeleting}
                onSavedChange={refreshSavedCount}
              />
            </section>
          </div>
        )}

        {!error && !isLoading && results.length === 0 && !searchMeta && (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[4px] border-2 border-line-strong text-ink-3">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <p className="text-sm text-ink-2">
              Search indexed papers, or{" "}
              <button
                onClick={() => setIndexOpen(true)}
                className="font-medium text-accent underline decoration-2 underline-offset-2 hover:text-accent-hover"
              >
                index some from arXiv
              </button>
              .
            </p>
            <div className="mt-4 flex max-w-md flex-wrap items-center justify-center gap-2 font-mono text-xs text-ink-3">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => handleSearch(ex)}
                  className="rounded-full border border-line-strong px-3 py-1 text-ink-2 transition-colors hover:border-accent hover:text-accent"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {!error && !isLoading && searchMeta && results.length === 0 && viewMode === "saved" && (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[4px] border-2 border-line-strong text-ink-3">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </div>
            <p className="text-sm text-ink-2">
              No saved papers yet. Click the bookmark icon on any paper to
              save it here.
            </p>
          </div>
        )}

        {!error && !isLoading && searchMeta && results.length === 0 && viewMode === "search" && (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[4px] border-2 border-line-strong text-ink-3">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-sm text-ink-2">
              No results for &ldquo;{searchMeta.query}&rdquo;. Try different
              terms, or{" "}
              <button
                onClick={() => setIndexOpen(true)}
                className="font-medium text-accent underline decoration-2 underline-offset-2 hover:text-accent-hover"
              >
                index more papers
              </button>
              .
            </p>
          </div>
        )}

        {isLoading && (
          <div className="flex h-full items-center justify-center">
            <svg className="h-6 w-6 animate-spin text-ink-3" viewBox="0 0 24 24" fill="none">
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
          </div>
        )}
      </div>

      <Settings isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
