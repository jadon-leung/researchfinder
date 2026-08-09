"""Seed the local vector index with a starter set of papers.

Run this once after a fresh clone (or as a Docker build step) so the app
isn't empty on first launch. As a side effect, this also downloads and
caches the embedding model, so it doesn't have to happen on a user's
first real request.

Usage (from the backend/ directory, with the venv active):
    python -m scripts.seed_data
"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.search import search_service  # noqa: E402

# Mirrors the example queries shown in the frontend's empty state,
# so clicking any of them works with real local results immediately.
SEED_QUERIES = [
    "attention mechanisms",
    "graph neural networks",
    "diffusion models",
    "reinforcement learning from human feedback",
]

PAPERS_PER_QUERY = 20


async def main() -> None:
    print(f"Seeding index with {len(SEED_QUERIES)} topics "
          f"({PAPERS_PER_QUERY} papers each)...")
    print("First run will also download the embedding model - this may take a minute.\n")

    total = 0
    for query in SEED_QUERIES:
        try:
            count = await search_service.index_papers_from_arxiv(
                query=query, max_results=PAPERS_PER_QUERY
            )
            print(f"  [ok] {query!r}: indexed {count} papers")
            total += count
        except Exception as e:
            print(f"  [skip] {query!r}: failed ({e})")

    print(f"\nDone. {total} papers indexed.")


if __name__ == "__main__":
    asyncio.run(main())
