from fastapi import APIRouter, HTTPException, Query
from typing import Optional

from ..models.paper import PaperResponse
from ..db.vector_store import vector_store
from ..services.arxiv_client import arxiv_client
from ..services.search import search_service

router = APIRouter(prefix="/papers", tags=["papers"])


@router.get("/{arxiv_id}", response_model=PaperResponse)
async def get_paper(arxiv_id: str):
    """Get a paper by its arXiv ID."""
    paper = vector_store.get_by_id(arxiv_id)
    
    if paper:
        return paper
    
    papers = await arxiv_client.get_by_ids([arxiv_id])
    if not papers:
        raise HTTPException(status_code=404, detail="Paper not found")
    
    paper_data = papers[0]
    return PaperResponse(**paper_data.model_dump())


@router.get("/{arxiv_id}/similar")
async def get_similar_papers(
    arxiv_id: str,
    limit: int = Query(default=10, ge=1, le=50),
):
    """Find papers similar to a given paper."""
    results = await search_service.find_similar(arxiv_id, limit=limit)
    
    if not results:
        paper = vector_store.get_by_id(arxiv_id)
        if not paper:
            papers = await arxiv_client.get_by_ids([arxiv_id])
            if papers:
                vector_store.add_paper(papers[0])
                results = await search_service.find_similar(arxiv_id, limit=limit)
    
    return {
        "arxiv_id": arxiv_id,
        "similar": results,
        "total": len(results),
    }


@router.post("/fetch")
async def fetch_papers(
    query: Optional[str] = None,
    category: Optional[str] = None,
    max_results: int = Query(default=50, ge=1, le=200),
):
    """Fetch papers from arXiv and index them."""
    if not query and not category:
        raise HTTPException(
            status_code=400,
            detail="Either query or category must be provided"
        )
    
    try:
        count = await search_service.index_papers_from_arxiv(
            query=query,
            category=category,
            max_results=max_results,
        )
        
        return {
            "message": f"Successfully indexed {count} papers",
            "count": count,
            "query": query,
            "category": category,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/")
async def list_papers(
    limit: int = Query(default=20, ge=1, le=100),
    category: Optional[str] = None,
):
    """List indexed papers."""
    results = vector_store.search(
        query="",
        limit=limit,
        category=category,
    )
    
    papers = [paper for paper, _ in results]
    
    return {
        "papers": papers,
        "total": len(papers),
        "indexed_count": vector_store.count(),
    }


@router.delete("/{arxiv_id}")
async def delete_paper(arxiv_id: str):
    """Delete a paper from the index."""
    success = vector_store.delete(arxiv_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Paper not found")
    
    return {"message": f"Paper {arxiv_id} deleted successfully"}
