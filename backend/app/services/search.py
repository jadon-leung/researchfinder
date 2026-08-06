import time
from datetime import datetime, timedelta
from typing import Optional
import logging

from ..models.paper import PaperResponse
from ..models.search import SearchQuery, SearchResponse, SearchResult
from .arxiv_client import arxiv_client

logger = logging.getLogger(__name__)


def _get_vector_store():
    """Lazy import vector store to avoid import errors."""
    try:
        from ..db.vector_store import vector_store
        return vector_store
    except Exception as e:
        logger.warning(f"Vector store unavailable: {e}")
        return None


class SearchService:
    def __init__(self):
        self.recency_weight = 0.1
        self.similarity_weight = 0.9
    
    def _compute_rank_score(
        self,
        similarity: float,
        published: datetime,
        max_age_days: int = 365,
    ) -> float:
        """Compute combined ranking score from similarity and recency."""
        age = datetime.now(published.tzinfo) - published
        age_days = max(0, age.days)
        
        recency_score = max(0, 1 - (age_days / max_age_days))
        
        rank_score = (
            self.similarity_weight * similarity +
            self.recency_weight * recency_score
        )
        
        return rank_score
    
    async def search(self, query: SearchQuery) -> SearchResponse:
        """Perform semantic search across local index and optionally arXiv."""
        start_time = time.time()
        
        results: list[SearchResult] = []
        seen_ids: set[str] = set()
        
        vs = _get_vector_store()
        if vs is not None:
            try:
                local_results = vs.search(
                    query=query.query,
                    limit=query.limit,
                    category=query.category,
                )
                
                for paper, similarity in local_results:
                    if paper.arxiv_id in seen_ids:
                        continue
                    seen_ids.add(paper.arxiv_id)
                    
                    rank_score = self._compute_rank_score(similarity, paper.published)
                    paper.rank_score = rank_score
                    
                    results.append(SearchResult(
                        paper=paper,
                        score=rank_score,
                        source="local",
                    ))
            except Exception as e:
                logger.warning(f"Local search failed: {e}")
        
        if query.include_arxiv and len(results) < query.limit:
            try:
                arxiv_papers = await arxiv_client.search(
                    query=query.query,
                    category=query.category,
                    max_results=query.limit - len(results),
                )
                
                for paper in arxiv_papers:
                    if paper.arxiv_id in seen_ids:
                        continue
                    seen_ids.add(paper.arxiv_id)
                    
                    paper_response = PaperResponse(
                        **paper.model_dump(),
                        similarity_score=0.5,
                    )
                    
                    rank_score = self._compute_rank_score(0.5, paper.published)
                    paper_response.rank_score = rank_score
                    
                    results.append(SearchResult(
                        paper=paper_response,
                        score=rank_score,
                        source="arxiv",
                    ))
            except Exception as e:
                print(f"arXiv search error: {e}")
        
        results.sort(key=lambda r: r.score, reverse=True)
        results = results[:query.limit]
        
        query_time_ms = (time.time() - start_time) * 1000
        
        return SearchResponse(
            results=results,
            total=len(results),
            query=query.query,
            query_time_ms=round(query_time_ms, 2),
        )
    
    async def find_similar(
        self,
        arxiv_id: str,
        limit: int = 10,
    ) -> list[SearchResult]:
        """Find papers similar to a given paper."""
        vs = _get_vector_store()
        if vs is None:
            return []
        
        try:
            similar = vs.get_similar(arxiv_id, limit=limit)
        except Exception as e:
            logger.warning(f"Find similar failed: {e}")
            return []
        
        results = []
        for paper, similarity in similar:
            rank_score = self._compute_rank_score(similarity, paper.published)
            paper.rank_score = rank_score
            
            results.append(SearchResult(
                paper=paper,
                score=rank_score,
                source="local",
            ))
        
        return results
    
    async def index_papers_from_arxiv(
        self,
        query: Optional[str] = None,
        category: Optional[str] = None,
        max_results: int = 50,
    ) -> int:
        """Fetch papers from arXiv and index them."""
        if query:
            papers = await arxiv_client.search(
                query=query,
                category=category,
                max_results=max_results,
            )
        elif category:
            papers = await arxiv_client.get_recent(
                category=category,
                max_results=max_results,
            )
        else:
            raise ValueError("Either query or category must be provided")
        
        vs = _get_vector_store()
        if papers and vs is not None:
            try:
                vs.add_papers(papers)
            except Exception as e:
                logger.warning(f"Failed to index papers: {e}")
        
        return len(papers)


search_service = SearchService()
