"use client";

import { useState, useEffect } from "react";
import { SearchBar, PaperCard, PaperModal, FetchPapers } from "@/components";
import { api } from "@/lib/api";
import type { Paper, SearchResult, StatsResponse } from "@/types";

export default function Home() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [searchMeta, setSearchMeta] = useState<{
    query: string;
    total: number;
    queryTimeMs: number;
  } | null>(null);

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
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Research Finder
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover academic papers using AI-powered semantic search.
            Find relevant research by meaning, not just keywords.
          </p>

          {stats && (
            <p className="mt-4 text-sm text-gray-500">
              {stats.indexed_papers.toLocaleString()} papers indexed
            </p>
          )}
        </header>

        <div className="flex justify-center mb-8">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </div>

        <div className="flex justify-center mb-8">
          <FetchPapers onFetched={loadStats} />
        </div>

        {error && (
          <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 
                          rounded-xl text-red-700 text-center">
            {error}
          </div>
        )}

        {searchMeta && (
          <div className="max-w-3xl mx-auto mb-6 flex items-center justify-between 
                          text-sm text-gray-600">
            <span>
              Found <strong>{searchMeta.total}</strong> results for &quot;
              <strong>{searchMeta.query}</strong>&quot;
            </span>
            <span className="text-gray-400">
              {searchMeta.queryTimeMs.toFixed(0)}ms
            </span>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-4">
            {results.map((result) => (
              <PaperCard
                key={result.paper.arxiv_id}
                paper={result.paper}
                score={result.score}
                source={result.source}
                onSelect={setSelectedPaper}
              />
            ))}
          </div>
        )}

        {!isLoading && !error && results.length === 0 && !searchMeta && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 
                            bg-blue-100 rounded-full mb-6">
              <svg
                className="w-10 h-10 text-blue-600"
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
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Start Your Research
            </h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Search for topics like &quot;attention mechanisms&quot;, &quot;graph neural networks&quot;,
              or &quot;language model fine-tuning&quot;
            </p>
          </div>
        )}

        {!isLoading && searchMeta && results.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 
                            bg-gray-100 rounded-full mb-6">
              <svg
                className="w-10 h-10 text-gray-400"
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
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              No Results Found
            </h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Try a different search term or fetch papers from arXiv first.
            </p>
          </div>
        )}
      </div>

      {selectedPaper && (
        <PaperModal
          paper={selectedPaper}
          onClose={() => setSelectedPaper(null)}
        />
      )}
    </main>
  );
}
