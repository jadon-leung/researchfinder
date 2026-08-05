from fastapi import APIRouter, Query
from typing import Optional
from datetime import datetime

from ..models.search import SearchQuery, SearchResponse
from ..services.search import search_service
from ..db.vector_store import vector_store

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=SearchResponse)
async def search_papers(
    q: str = Query(..., min_length=1, description="Search query"),
    limit: int = Query(default=20, ge=1, le=100),
    category: Optional[str] = Query(default=None, description="arXiv category filter"),
    include_arxiv: bool = Query(default=True, description="Include arXiv API results"),
):
    """Search for papers using semantic similarity."""
    query = SearchQuery(
        query=q,
        limit=limit,
        category=category,
        include_arxiv=include_arxiv,
    )
    
    return await search_service.search(query)


@router.get("/stats")
async def get_stats():
    """Get search index statistics."""
    return {
        "indexed_papers": vector_store.count(),
        "timestamp": datetime.now().isoformat(),
    }
