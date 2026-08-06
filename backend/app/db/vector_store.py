import chromadb
from chromadb.config import Settings as ChromaSettings
from typing import Optional
from pathlib import Path
import json
from datetime import datetime

from ..config import settings
from ..models.paper import Paper, PaperResponse, Author


def _get_embedding_service():
    from ..services.embedding import embedding_service
    return embedding_service


class VectorStore:
    _instance: Optional["VectorStore"] = None
    _client: Optional[chromadb.Client] = None
    _collection: Optional[chromadb.Collection] = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if self._client is None:
            persist_dir = Path(settings.chroma_persist_directory)
            persist_dir.mkdir(parents=True, exist_ok=True)
            
            self._client = chromadb.PersistentClient(
                path=str(persist_dir),
                settings=ChromaSettings(anonymized_telemetry=False),
            )
            self._collection = self._client.get_or_create_collection(
                name=settings.chroma_collection_name,
                metadata={"hnsw:space": "cosine"},
            )
    
    @property
    def collection(self) -> chromadb.Collection:
        if self._collection is None:
            raise RuntimeError("Vector store not initialized")
        return self._collection
    
    def _paper_to_metadata(self, paper: Paper) -> dict:
        """Convert paper to metadata dict for ChromaDB."""
        return {
            "arxiv_id": paper.arxiv_id,
            "title": paper.title,
            "authors": json.dumps([a.model_dump() for a in paper.authors]),
            "categories": json.dumps(paper.categories),
            "primary_category": paper.primary_category or "",
            "published": paper.published.isoformat(),
            "updated": paper.updated.isoformat() if paper.updated else "",
            "pdf_url": paper.pdf_url or "",
            "arxiv_url": paper.arxiv_url or "",
            "indexed_at": datetime.now().isoformat(),
        }
    
    def _metadata_to_paper(self, metadata: dict, abstract: str) -> PaperResponse:
        """Convert ChromaDB metadata back to Paper."""
        authors_data = json.loads(metadata.get("authors", "[]"))
        authors = [Author(**a) for a in authors_data]
        
        categories = json.loads(metadata.get("categories", "[]"))
        
        published = datetime.fromisoformat(metadata["published"])
        updated = None
        if metadata.get("updated"):
            updated = datetime.fromisoformat(metadata["updated"])
        
        indexed_at = None
        if metadata.get("indexed_at"):
            indexed_at = datetime.fromisoformat(metadata["indexed_at"])
        
        return PaperResponse(
            id=metadata["arxiv_id"],
            arxiv_id=metadata["arxiv_id"],
            title=metadata["title"],
            abstract=abstract,
            authors=authors,
            categories=categories,
            primary_category=metadata.get("primary_category") or None,
            published=published,
            updated=updated,
            pdf_url=metadata.get("pdf_url") or None,
            arxiv_url=metadata.get("arxiv_url") or None,
            indexed_at=indexed_at,
        )
    
    def add_paper(self, paper: Paper) -> str:
        """Add a paper to the vector store."""
        doc_id = f"arxiv_{paper.arxiv_id}"
        
        embedding = _get_embedding_service().embed_paper(paper.title, paper.abstract)
        metadata = self._paper_to_metadata(paper)
        
        existing = self.collection.get(ids=[doc_id])
        if existing["ids"]:
            self.collection.update(
                ids=[doc_id],
                embeddings=[embedding],
                metadatas=[metadata],
                documents=[paper.abstract],
            )
        else:
            self.collection.add(
                ids=[doc_id],
                embeddings=[embedding],
                metadatas=[metadata],
                documents=[paper.abstract],
            )
        
        return doc_id
    
    def add_papers(self, papers: list[Paper]) -> list[str]:
        """Add multiple papers to the vector store."""
        if not papers:
            return []
        
        doc_ids = [f"arxiv_{p.arxiv_id}" for p in papers]
        embed_svc = _get_embedding_service()
        embeddings = [
            embed_svc.embed_paper(p.title, p.abstract) 
            for p in papers
        ]
        metadatas = [self._paper_to_metadata(p) for p in papers]
        documents = [p.abstract for p in papers]
        
        existing = self.collection.get(ids=doc_ids)
        existing_ids = set(existing["ids"])
        
        new_indices = [i for i, did in enumerate(doc_ids) if did not in existing_ids]
        update_indices = [i for i, did in enumerate(doc_ids) if did in existing_ids]
        
        if new_indices:
            self.collection.add(
                ids=[doc_ids[i] for i in new_indices],
                embeddings=[embeddings[i] for i in new_indices],
                metadatas=[metadatas[i] for i in new_indices],
                documents=[documents[i] for i in new_indices],
            )
        
        if update_indices:
            self.collection.update(
                ids=[doc_ids[i] for i in update_indices],
                embeddings=[embeddings[i] for i in update_indices],
                metadatas=[metadatas[i] for i in update_indices],
                documents=[documents[i] for i in update_indices],
            )
        
        return doc_ids
    
    def search(
        self,
        query: str,
        limit: int = 20,
        category: Optional[str] = None,
    ) -> list[tuple[PaperResponse, float]]:
        """Search for papers by semantic similarity."""
        query_embedding = _get_embedding_service().embed_text(query)
        
        where_filter = None
        if category:
            where_filter = {"primary_category": category}
        
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            where=where_filter,
            include=["metadatas", "documents", "distances"],
        )
        
        papers_with_scores = []
        
        if results["ids"] and results["ids"][0]:
            for i, doc_id in enumerate(results["ids"][0]):
                metadata = results["metadatas"][0][i]
                abstract = results["documents"][0][i]
                distance = results["distances"][0][i]
                
                similarity = 1 - distance
                
                paper = self._metadata_to_paper(metadata, abstract)
                paper.similarity_score = similarity
                
                papers_with_scores.append((paper, similarity))
        
        return papers_with_scores
    
    def get_similar(
        self,
        arxiv_id: str,
        limit: int = 10,
    ) -> list[tuple[PaperResponse, float]]:
        """Find papers similar to a given paper."""
        doc_id = f"arxiv_{arxiv_id}"
        
        existing = self.collection.get(
            ids=[doc_id],
            include=["embeddings"],
        )
        
        if not existing["ids"]:
            return []
        
        paper_embedding = existing["embeddings"][0]
        
        results = self.collection.query(
            query_embeddings=[paper_embedding],
            n_results=limit + 1,
            include=["metadatas", "documents", "distances"],
        )
        
        papers_with_scores = []
        
        if results["ids"] and results["ids"][0]:
            for i, result_id in enumerate(results["ids"][0]):
                if result_id == doc_id:
                    continue
                
                metadata = results["metadatas"][0][i]
                abstract = results["documents"][0][i]
                distance = results["distances"][0][i]
                
                similarity = 1 - distance
                
                paper = self._metadata_to_paper(metadata, abstract)
                paper.similarity_score = similarity
                
                papers_with_scores.append((paper, similarity))
        
        return papers_with_scores[:limit]
    
    def get_by_id(self, arxiv_id: str) -> Optional[PaperResponse]:
        """Get a paper by its arXiv ID."""
        doc_id = f"arxiv_{arxiv_id}"
        
        results = self.collection.get(
            ids=[doc_id],
            include=["metadatas", "documents"],
        )
        
        if not results["ids"]:
            return None
        
        metadata = results["metadatas"][0]
        abstract = results["documents"][0]
        
        return self._metadata_to_paper(metadata, abstract)
    
    def count(self) -> int:
        """Get total number of indexed papers."""
        return self.collection.count()
    
    def delete(self, arxiv_id: str) -> bool:
        """Delete a paper from the vector store."""
        doc_id = f"arxiv_{arxiv_id}"
        
        try:
            self.collection.delete(ids=[doc_id])
            return True
        except Exception:
            return False


vector_store = VectorStore()
