import type { SearchResult } from "@/types";

const STORAGE_KEY = "researchfinder_saved_papers";

function readAll(): SearchResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(items: SearchResult[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function getSavedPapers(): SearchResult[] {
  return readAll();
}

export function getSavedCount(): number {
  return readAll().length;
}

export function isSaved(arxivId: string): boolean {
  return readAll().some((r) => r.paper.arxiv_id === arxivId);
}

/** Adds or removes the paper from the saved list. Returns the new saved state. */
export function toggleSavedPaper(result: SearchResult): boolean {
  const items = readAll();
  const index = items.findIndex((r) => r.paper.arxiv_id === result.paper.arxiv_id);

  if (index !== -1) {
    items.splice(index, 1);
    writeAll(items);
    return false;
  }

  items.unshift(result);
  writeAll(items);
  return true;
}
