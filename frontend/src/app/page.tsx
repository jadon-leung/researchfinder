"use client";

import { useState, useEffect } from "react";
import { SearchBar, PaperCard, PaperModal, FetchPapers, Settings } from "@/components";
import { api } from "@/lib/api";
import { hasApiKey } from "@/lib/llm";
import type { Paper, SearchResult, StatsResponse } from "@/types";

const MOCK: SearchResult[] = [
  {
    score: 0.94,
    source: "local",
    paper: {
      arxiv_id: "2401.12345",
      title: "Attention Is All You Need: Revisiting Transformer Architectures for Long-Context Reasoning",
      abstract:
        "We study how self-attention mechanisms scale to long-context reasoning tasks, proposing a sparse attention variant that reduces quadratic complexity while preserving accuracy on benchmark suites. Our results show consistent gains across retrieval and summarization tasks.",
      authors: [{ name: "Vaswani, A." }, { name: "Shazeer, N." }, { name: "Parmar, N." }, { name: "Uszkoreit, J." }],
      categories: ["cs.CL", "cs.LG"],
      primary_category: "cs.CL",
      published: "2024-01-15T00:00:00Z",
      pdf_url: "#",
      arxiv_url: "#",
    },
  },
  {
    score: 0.81,
    source: "arxiv",
    paper: {
      arxiv_id: "2403.09876",
      title: "Graph Neural Networks for Molecular Property Prediction at Scale",
      abstract:
        "This work introduces a scalable graph neural network architecture for predicting molecular properties from raw structural data, achieving state-of-the-art results on three chemistry benchmarks while reducing training time by 40%.",
      authors: [{ name: "Chen, L." }, { name: "Okafor, M." }],
      categories: ["cs.LG", "physics.chem-ph"],
      primary_category: "cs.LG",
      published: "2024-03-02T00:00:00Z",
      pdf_url: "#",
      arxiv_url: "#",
    },
  },
];

export default function Home() {
  const [results, setResults] = useState<SearchResult[]>(
    typeof window !== "undefined" && window.location.search.includes("preview")
      ? MOCK
      : []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [searchMeta, setSearchMeta] = useState<{
    query: string;
    total: number;
    queryTimeMs: number;
  } | null>(
    typeof window !== "undefined" && window.location.search.includes("preview")
      ? { query: "attention mechanisms", total: 2, queryTimeMs: 38 }
      : null
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (e) {
      console.error("Failed to load stats:", e);
    }
  };

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setSearchMeta(null);

    try {
      const response = await api.search(query, { limit: 30 });
      setResults(response.results);
      setSearchMeta({
        query: response.query,
        total: response.total,
        queryTimeMs: response.query_time_ms,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-16 sm:pt-24">
        <header className="animate-rise mb-12 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line-strong bg-paper-raised px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-ink-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            Semantic search, powered locally
          </div>

          <h1 className="font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Find papers by
            <br />
            what they{" "}
            <span className="underline-marker text-accent">actually mean</span>.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-balance text-[1.05rem] leading-relaxed text-ink-2">
            Research Finder reads meaning, not keywords — indexing arXiv with
            vector embeddings so the paper you need surfaces even when it
            doesn&apos;t share your exact words.
          </p>

          {stats && (
            <p className="mt-5 font-mono text-xs text-ink-3">
              {stats.indexed_papers.toLocaleString()} papers indexed and searchable
            </p>
          )}

          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-2 rounded-[4px] border-2 border-line-strong bg-paper-raised px-4 py-2 text-sm font-medium text-ink-2 transition-colors hover:border-ink hover:text-ink"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {hasApiKey() ? "AI Enabled" : "Add API Key"}
            </button>
          </div>
        </header>

        <div
          className="animate-rise mb-6 flex justify-center"
          style={{ animationDelay: "0.1s" }}
        >
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </div>

        <div
          className="animate-rise mb-14 flex justify-center"
          style={{ animationDelay: "0.15s" }}
        >
          <FetchPapers onFetched={loadStats} />
        </div>

        {error && (
          <div className="animate-rise mx-auto mb-8 max-w-2xl rounded-[4px] border-2 border-accent bg-accent-soft px-5 py-4 text-center text-sm font-medium text-accent">
            {error}
          </div>
        )}

        {searchMeta && (
          <div className="mb-6 flex items-center justify-between border-b-2 border-dashed border-line pb-4 font-mono text-xs text-ink-2">
            <span>
              <strong className="text-ink">{searchMeta.total}</strong> results
              for &ldquo;<strong className="text-ink">{searchMeta.query}</strong>
              &rdquo;
            </span>
            <span className="text-ink-3">{searchMeta.queryTimeMs.toFixed(0)}ms</span>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-4">
            {results.map((result, i) => (
              <div
                key={result.paper.arxiv_id}
                className="animate-rise"
                style={{ animationDelay: `${Math.min(i * 0.05, 0.4)}s` }}
              >
                <PaperCard
                  paper={result.paper}
                  score={result.score}
                  source={result.source}
                  onSelect={setSelectedPaper}
                />
              </div>
            ))}
          </div>
        )}

        {!isLoading && !error && results.length === 0 && !searchMeta && (
          <div className="animate-rise flex flex-col items-center py-16 text-center" style={{ animationDelay: "0.2s" }}>
            <div className="mb-6 flex h-16 w-16 rotate-3 items-center justify-center rounded-[4px] border-2 border-ink bg-accent-soft">
              <svg
                className="h-8 w-8 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Start your research
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-2">
              Search for a topic, or use the example chips above to see
              semantic search find papers that don&apos;t share a single
              keyword with your query.
            </p>
          </div>
        )}

        {!isLoading && searchMeta && results.length === 0 && (
          <div className="animate-rise flex flex-col items-center py-16 text-center">
            <div className="mb-6 flex h-16 w-16 -rotate-3 items-center justify-center rounded-[4px] border-2 border-ink bg-paper-raised">
              <svg
                className="h-8 w-8 text-ink-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              No results found
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-2">
              Try a different phrase, or fetch fresh papers from arXiv using
              the panel above.
            </p>
          </div>
        )}
      </div>

      {selectedPaper && (
        <PaperModal
          paper={selectedPaper}
          onClose={() => setSelectedPaper(null)}
          onNeedApiKey={() => {
            setSelectedPaper(null);
            setSettingsOpen(true);
          }}
        />
      )}

      <Settings isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
