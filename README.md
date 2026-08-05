<div align="center">
  <h1>Research Finder</h1>
  <p><strong>AI-Powered Academic Paper Discovery</strong></p>
  <p>Find, rank, and analyze research papers using semantic search and machine learning</p>
  
  <p>
    <img src="https://img.shields.io/badge/python-3.11+-blue.svg" alt="Python">
    <img src="https://img.shields.io/badge/FastAPI-0.109+-green.svg" alt="FastAPI">
    <img src="https://img.shields.io/badge/Next.js-14-black.svg" alt="Next.js">
    <img src="https://img.shields.io/badge/ChromaDB-0.4+-orange.svg" alt="ChromaDB">
    <img src="https://img.shields.io/badge/license-MIT-purple.svg" alt="License">
  </p>
</div>

---

## The Problem

Researchers waste hours manually searching through arXiv, often missing relevant papers because traditional keyword search fails to capture semantic meaning. A search for "neural network optimization" won't find papers about "deep learning training techniques" even though they're topically identical.

## The Solution

Research Finder uses **vector embeddings** to understand the *meaning* behind your search, not just keywords. It indexes papers from arXiv, generates semantic embeddings using sentence-transformers, and ranks results by relevance—surfacing papers you'd otherwise miss.

---

## Features

| Feature | Description | Tech |
|---------|-------------|------|
| **Semantic Search** | Find papers by meaning, not just keywords | sentence-transformers, ChromaDB |
| **Smart Ranking** | Combines relevance, recency, and impact signals | Custom scoring algorithm |
| **Real-time arXiv Sync** | Fetch latest papers from any arXiv category | Async HTTP, XML parsing |
| **Similar Papers** | "More like this" recommendations | K-nearest neighbors |
| **Fast & Local** | No external API calls for search—runs entirely locally | Vector embeddings cached |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Next.js Frontend                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Search UI   │  │ Results View │  │ Paper Modal  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTP/REST
┌─────────────────────────────▼───────────────────────────────────┐
│                       FastAPI Backend                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ arXiv Client │  │  Embedding   │  │   Search     │          │
│  │   (httpx)    │  │   Service    │  │   Service    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                       Storage Layer                             │
│  ┌─────────────────────────┐  ┌─────────────────────────┐      │
│  │   ChromaDB (Vectors)    │  │   SQLite (Metadata)     │      │
│  └─────────────────────────┘  └─────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘
```

### Why This Architecture?

| Choice | Rationale |
|--------|-----------|
| **ChromaDB over Pinecone/Weaviate** | No server setup, embeds directly in Python, perfect for local-first apps |
| **sentence-transformers over OpenAI** | Free, fast, runs offline, 90%+ quality at 10x the speed |
| **FastAPI over Flask/Django** | Native async for concurrent arXiv fetches, automatic OpenAPI docs |
| **SQLite for metadata** | Lightweight, zero-config, sufficient for single-user research tool |

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- ~2GB disk space (for ML models on first run)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/researchfinder.git
cd researchfinder

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend setup
cd ../frontend
npm install
```

### Running

```bash
# Terminal 1: Start backend (from backend directory)
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2: Start frontend (from frontend directory)
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start searching!

---

## API Reference

### Search Papers

```http
GET /api/search?q={query}&limit={n}&category={cat}
```

**Response:**
```json
{
  "results": [
    {
      "paper": {
        "arxiv_id": "2401.12345",
        "title": "Attention Is All You Need",
        "authors": [{"name": "Vaswani, A."}],
        "abstract": "...",
        "similarity_score": 0.94,
        "published": "2024-01-15T00:00:00Z"
      },
      "score": 0.89,
      "source": "local"
    }
  ],
  "total": 150,
  "query_time_ms": 45
}
```

### Fetch Papers from arXiv

```http
POST /api/papers/fetch?query={query}&category={cat}&max_results={n}
```

### Get Similar Papers

```http
GET /api/papers/{arxiv_id}/similar?limit={n}
```

Full API docs available at `http://localhost:8000/docs` (Swagger UI)

---

## Performance

| Metric | Value |
|--------|-------|
| Search latency (10k papers) | <50ms |
| Embedding generation | ~100 papers/sec |
| Index size | ~1MB per 1000 papers |
| Memory usage | ~500MB (with model loaded) |

*Benchmarked on M1 MacBook Pro, 16GB RAM*

---

## Roadmap

- [x] arXiv API integration
- [x] Semantic search with embeddings
- [x] Paper ranking algorithm
- [x] Modern React UI
- [ ] LLM-powered summarization
- [ ] Citation graph visualization
- [ ] PDF full-text search
- [ ] Browser extension
- [ ] Multi-source support (Semantic Scholar, PubMed)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS |
| **Backend** | Python 3.11+, FastAPI, Pydantic |
| **Vector DB** | ChromaDB |
| **Embeddings** | sentence-transformers (`all-MiniLM-L6-v2`) |
| **HTTP Client** | httpx (async) |

---

## Project Structure

```
researchfinder/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Settings
│   │   ├── models/              # Pydantic schemas
│   │   ├── services/            # Business logic
│   │   ├── db/                  # Vector store
│   │   └── routers/             # API endpoints
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js pages
│   │   ├── components/          # React components
│   │   ├── lib/                 # API client
│   │   └── types/               # TypeScript types
│   └── package.json
└── README.md
```

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with FastAPI, Next.js, and ChromaDB</p>
  <p>
    <a href="https://arxiv.org">Powered by arXiv</a>
  </p>
</div>
