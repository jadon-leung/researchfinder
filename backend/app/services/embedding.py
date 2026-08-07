from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from sentence_transformers import SentenceTransformer

from ..config import settings


class EmbeddingService:
    _instance: Optional["EmbeddingService"] = None
    _model: Optional["SentenceTransformer"] = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        pass
    
    @property
    def model(self) -> "SentenceTransformer":
        if self._model is None:
            from sentence_transformers import SentenceTransformer
            self._model = SentenceTransformer(settings.embedding_model)
        return self._model
    
    def embed_text(self, text: str) -> list[float]:
        """Generate embedding for a single text."""
        embedding = self.model.encode(text, convert_to_numpy=True)
        return embedding.tolist()
    
    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        """Generate embeddings for multiple texts."""
        embeddings = self.model.encode(texts, convert_to_numpy=True)
        return embeddings.tolist()
    
    def embed_paper(self, title: str, abstract: str) -> list[float]:
        """Generate embedding for a paper using title and abstract."""
        combined_text = f"{title}\n\n{abstract}"
        return self.embed_text(combined_text)

    def embed_papers(self, papers: list[tuple[str, str]]) -> list[list[float]]:
        """Generate embeddings for multiple papers (title, abstract) in a single batched call."""
        combined_texts = [f"{title}\n\n{abstract}" for title, abstract in papers]
        return self.embed_texts(combined_texts)
    
    def compute_similarity(self, embedding1: list[float], embedding2: list[float]) -> float:
        """Compute cosine similarity between two embeddings."""
        import numpy as np
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        dot_product = np.dot(vec1, vec2)
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        
        if norm1 == 0 or norm2 == 0:
            return 0.0
        
        return float(dot_product / (norm1 * norm2))


embedding_service = EmbeddingService()
