import httpx
import asyncio
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Optional
from urllib.parse import urlencode

from ..config import settings
from ..models.paper import Paper, Author


class ArxivClient:
    ARXIV_NS = {
        "atom": "http://www.w3.org/2005/Atom",
        "arxiv": "http://arxiv.org/schemas/atom",
    }
    
    def __init__(self):
        self.base_url = settings.arxiv_base_url
        self.max_results = settings.arxiv_max_results
        self.rate_limit = settings.arxiv_rate_limit_seconds
        self._last_request_time: Optional[float] = None
    
    async def _rate_limit_wait(self):
        """Respect arXiv's rate limiting (3 seconds between requests)."""
        if self._last_request_time is not None:
            elapsed = asyncio.get_event_loop().time() - self._last_request_time
            if elapsed < self.rate_limit:
                await asyncio.sleep(self.rate_limit - elapsed)
        self._last_request_time = asyncio.get_event_loop().time()
    
    def _build_query(
        self,
        search_query: Optional[str] = None,
        id_list: Optional[list[str]] = None,
        category: Optional[str] = None,
        start: int = 0,
        max_results: Optional[int] = None,
    ) -> str:
        """Build arXiv API query URL."""
        params = {
            "start": start,
            "max_results": max_results or self.max_results,
        }
        
        query_parts = []
        if search_query:
            query_parts.append(f"all:{search_query}")
        if category:
            query_parts.append(f"cat:{category}")
        
        if query_parts:
            params["search_query"] = " AND ".join(query_parts)
        
        if id_list:
            params["id_list"] = ",".join(id_list)
        
        return f"{self.base_url}?{urlencode(params)}"
    
    def _parse_paper(self, entry: ET.Element) -> Paper:
        """Parse a single paper entry from arXiv XML."""
        def get_text(element: Optional[ET.Element], default: str = "") -> str:
            return element.text.strip() if element is not None and element.text else default
        
        arxiv_id_full = get_text(entry.find("atom:id", self.ARXIV_NS))
        arxiv_id = arxiv_id_full.split("/abs/")[-1].split("v")[0]
        
        title = get_text(entry.find("atom:title", self.ARXIV_NS))
        title = " ".join(title.split())
        
        abstract = get_text(entry.find("atom:summary", self.ARXIV_NS))
        abstract = " ".join(abstract.split())
        
        authors = []
        for author_elem in entry.findall("atom:author", self.ARXIV_NS):
            name = get_text(author_elem.find("atom:name", self.ARXIV_NS))
            affiliation_elem = author_elem.find("arxiv:affiliation", self.ARXIV_NS)
            affiliation = get_text(affiliation_elem) if affiliation_elem is not None else None
            if name:
                authors.append(Author(name=name, affiliation=affiliation))
        
        categories = []
        primary_category = None
        for cat_elem in entry.findall("atom:category", self.ARXIV_NS):
            term = cat_elem.get("term")
            if term:
                categories.append(term)
        
        primary_cat_elem = entry.find("arxiv:primary_category", self.ARXIV_NS)
        if primary_cat_elem is not None:
            primary_category = primary_cat_elem.get("term")
        
        published_str = get_text(entry.find("atom:published", self.ARXIV_NS))
        updated_str = get_text(entry.find("atom:updated", self.ARXIV_NS))
        
        def parse_date(date_str: str) -> Optional[datetime]:
            if not date_str:
                return None
            try:
                return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
            except ValueError:
                return None
        
        published = parse_date(published_str) or datetime.now()
        updated = parse_date(updated_str)
        
        pdf_url = None
        arxiv_url = None
        for link in entry.findall("atom:link", self.ARXIV_NS):
            if link.get("title") == "pdf":
                pdf_url = link.get("href")
            elif link.get("type") == "text/html":
                arxiv_url = link.get("href")
        
        return Paper(
            arxiv_id=arxiv_id,
            title=title,
            abstract=abstract,
            authors=authors,
            categories=categories,
            primary_category=primary_category,
            published=published,
            updated=updated,
            pdf_url=pdf_url,
            arxiv_url=arxiv_url or f"https://arxiv.org/abs/{arxiv_id}",
        )
    
    async def search(
        self,
        query: str,
        category: Optional[str] = None,
        max_results: int = 20,
    ) -> list[Paper]:
        """Search arXiv for papers matching the query."""
        await self._rate_limit_wait()
        
        url = self._build_query(
            search_query=query,
            category=category,
            max_results=max_results,
        )
        
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get(url, timeout=30.0)
            response.raise_for_status()
        
        root = ET.fromstring(response.text)
        papers = []
        
        for entry in root.findall("atom:entry", self.ARXIV_NS):
            try:
                paper = self._parse_paper(entry)
                papers.append(paper)
            except Exception as e:
                print(f"Error parsing paper: {e}")
                continue
        
        return papers
    
    async def get_by_ids(self, arxiv_ids: list[str]) -> list[Paper]:
        """Fetch specific papers by their arXiv IDs."""
        if not arxiv_ids:
            return []
        
        await self._rate_limit_wait()
        
        url = self._build_query(id_list=arxiv_ids)
        
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get(url, timeout=30.0)
            response.raise_for_status()
        
        root = ET.fromstring(response.text)
        papers = []
        
        for entry in root.findall("atom:entry", self.ARXIV_NS):
            try:
                paper = self._parse_paper(entry)
                papers.append(paper)
            except Exception as e:
                print(f"Error parsing paper: {e}")
                continue
        
        return papers
    
    async def get_recent(
        self,
        category: str,
        max_results: int = 50,
    ) -> list[Paper]:
        """Get recent papers from a specific category."""
        await self._rate_limit_wait()
        
        url = self._build_query(
            category=category,
            max_results=max_results,
        )
        
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get(url, timeout=30.0)
            response.raise_for_status()
        
        root = ET.fromstring(response.text)
        papers = []
        
        for entry in root.findall("atom:entry", self.ARXIV_NS):
            try:
                paper = self._parse_paper(entry)
                papers.append(paper)
            except Exception as e:
                print(f"Error parsing paper: {e}")
                continue
        
        return papers


arxiv_client = ArxivClient()
