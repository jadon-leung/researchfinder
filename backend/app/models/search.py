from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .paper import PaperResponse


class SearchQuery(BaseModel):
    query: str = Field(..., min_length=1, description="Search query text")
    limit: int = Field(default=20, ge=1, le=100)
    category: Optional[str] = Field(default=None, description="arXiv category filter")
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    include_arxiv: bool = Field(default=True, description="Also search arXiv API")


class SearchResult(BaseModel):
    paper: PaperResponse
    score: float = Field(..., description="Combined relevance score")
    source: str = Field(..., description="'local' or 'arxiv'")


class SearchResponse(BaseModel):
    results: list[SearchResult]
    total: int
    query: str
    query_time_ms: float
