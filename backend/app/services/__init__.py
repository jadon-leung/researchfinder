from .arxiv_client import ArxivClient
from .search import SearchService

def get_embedding_service():
    from .embedding import EmbeddingService, embedding_service
    return embedding_service

__all__ = ["ArxivClient", "SearchService", "get_embedding_service"]
