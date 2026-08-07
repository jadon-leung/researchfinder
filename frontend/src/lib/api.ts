import type {
  Paper,
  SearchResponse,
  FetchResponse,
  StatsResponse,
  SearchResult,
  DeleteResponse,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl;
  }

  private async fetch<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `API error: ${response.status}`);
    }

    return response.json();
  }

  async search(
    query: string,
    options: {
      limit?: number;
      category?: string;
      includeArxiv?: boolean;
    } = {}
  ): Promise<SearchResponse> {
    const params = new URLSearchParams({
      q: query,
      limit: String(options.limit || 20),
      include_arxiv: String(options.includeArxiv ?? true),
    });

    if (options.category) {
      params.set("category", options.category);
    }

    return this.fetch<SearchResponse>(`/api/search?${params}`);
  }

  async getPaper(arxivId: string): Promise<Paper> {
    return this.fetch<Paper>(`/api/papers/${arxivId}`);
  }

  async getSimilarPapers(
    arxivId: string,
    limit: number = 10
  ): Promise<{ arxiv_id: string; similar: SearchResult[]; total: number }> {
    return this.fetch(`/api/papers/${arxivId}/similar?limit=${limit}`);
  }

  async deletePaper(arxivId: string): Promise<DeleteResponse> {
    return this.fetch<DeleteResponse>(`/api/papers/${arxivId}`, {
      method: "DELETE",
    });
  }

  async fetchPapers(options: {
    query?: string;
    category?: string;
    maxResults?: number;
  }): Promise<FetchResponse> {
    const params = new URLSearchParams();

    if (options.query) {
      params.set("query", options.query);
    }
    if (options.category) {
      params.set("category", options.category);
    }
    if (options.maxResults) {
      params.set("max_results", String(options.maxResults));
    }

    return this.fetch<FetchResponse>(`/api/papers/fetch?${params}`, {
      method: "POST",
    });
  }

  async getStats(): Promise<StatsResponse> {
    return this.fetch<StatsResponse>("/api/search/stats");
  }
}

export const api = new ApiClient();
