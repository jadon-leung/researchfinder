from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    app_name: str = "Research Finder"
    debug: bool = False

    arxiv_base_url: str = "https://export.arxiv.org/api/query"
    arxiv_max_results: int = 50
    arxiv_rate_limit_seconds: float = 3.0

    chroma_persist_directory: str = str(Path(__file__).parent.parent / "data" / "chroma")
    chroma_collection_name: str = "papers"

    embedding_model: str = "all-MiniLM-L6-v2"

    # Comma-separated list of origins allowed to call this API (no spaces),
    # e.g. "http://localhost:3000,https://myapp.example.com"
    cors_allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_allowed_origins.split(",") if origin.strip()]

    class Config:
        env_file = ".env"


settings = Settings()
