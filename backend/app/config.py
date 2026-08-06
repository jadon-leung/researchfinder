from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    app_name: str = "Research Finder"
    debug: bool = True
    
    arxiv_base_url: str = "https://export.arxiv.org/api/query"
    arxiv_max_results: int = 50
    arxiv_rate_limit_seconds: float = 3.0
    
    chroma_persist_directory: str = str(Path(__file__).parent.parent / "data" / "chroma")
    chroma_collection_name: str = "papers"
    
    embedding_model: str = "all-MiniLM-L6-v2"
    
    class Config:
        env_file = ".env"


settings = Settings()
