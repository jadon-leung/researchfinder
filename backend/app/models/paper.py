from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class Author(BaseModel):
    name: str
    affiliation: Optional[str] = None


class PaperBase(BaseModel):
    arxiv_id: str = Field(..., description="arXiv paper ID (e.g., '2401.12345')")
    title: str
    abstract: str
    authors: list[Author]
    categories: list[str] = Field(default_factory=list)
    primary_category: Optional[str] = None
    published: datetime
    updated: Optional[datetime] = None
    pdf_url: Optional[str] = None
    arxiv_url: Optional[str] = None


class PaperCreate(PaperBase):
    pass


class Paper(PaperBase):
    id: Optional[str] = None
    indexed_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class PaperResponse(Paper):
    similarity_score: Optional[float] = None
    rank_score: Optional[float] = None
