export interface Author {
  name: string;
  affiliation?: string;
}

export interface Paper {
  id?: string;
  arxiv_id: string;
  title: string;
  abstract: string;
  authors: Author[];
  categories: string[];
  primary_category?: string;
  published: string;
  updated?: string;
  pdf_url?: string;
  arxiv_url?: string;
  indexed_at?: string;
  similarity_score?: number;
  rank_score?: number;
}

export interface SearchResult {
  paper: Paper;
  score: number;
  source: "local" | "arxiv";
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
  query_time_ms: number;
}

export interface FetchResponse {
  message: string;
  count: number;
  query?: string;
  category?: string;
}

export interface DeleteResponse {
  message: string;
}

export interface StatsResponse {
  indexed_papers: number;
  timestamp: string;
}
