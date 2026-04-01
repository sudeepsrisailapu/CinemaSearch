"""
TMDB enrichment module.

Two public functions:
  enrich(movie_id, clean_title, year) -> dict  — async, fetches TMDB if not cached
  get_cached(movie_id)                -> dict  — sync, returns cached data or empty dict

The in-memory cache (_cache) persists for the lifetime of the server process.
On first visit to a movie detail page the TMDB call is made (< 300 ms).
Every subsequent request for that movie — including when it appears in list
responses — is served instantly from the cache.
"""

import asyncio
import os
import re

import httpx

TMDB_SEARCH = "https://api.themoviedb.org/3/search/movie"
TMDB_IMG    = "https://image.tmdb.org/t/p/w500"

# { movie_id: { "poster_url": str | None, "overview": str | None } }
_cache: dict[int, dict] = {}

_EMPTY = {"poster_url": None, "overview": None}


async def enrich(movie_id: int, clean_title: str, year: str | None) -> dict:
    if movie_id in _cache:
        return _cache[movie_id]

    api_key = os.getenv("TMDB_API_KEY", "")
    if not api_key:
        return _EMPTY

    params: dict = {"query": clean_title, "api_key": api_key}
    if year:
        params["year"] = year

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(TMDB_SEARCH, params=params)
        resp.raise_for_status()
        hits = resp.json().get("results", [])
    except Exception:
        # Network errors or bad responses should never crash the API endpoint
        _cache[movie_id] = _EMPTY
        return _EMPTY

    result = dict(_EMPTY)
    if hits:
        best = hits[0]
        path = best.get("poster_path")
        result["poster_url"] = f"{TMDB_IMG}{path}" if path else None
        result["overview"]   = best.get("overview") or None

    _cache[movie_id] = result
    return result


def get_cached(movie_id: int) -> dict:
    return _cache.get(movie_id, _EMPTY)


async def prewarm(movies: list[dict], limit: int = 50) -> None:
    top = sorted(movies, key=lambda m: m.get("rating_count", 0), reverse=True)[:limit]
    sem = asyncio.Semaphore(10)

    async def fetch_one(m: dict) -> None:
        async with sem:
            year_match = re.search(r"\((\d{4})\)$", m["title"])
            clean = re.sub(r"\s*\(\d{4}\)$", "", m["title"]).strip()
            year = year_match.group(1) if year_match else None
            await enrich(m["id"], clean, year)

    print(f"[TMDB] Pre-warming posters for top {len(top)} movies…")
    await asyncio.gather(*[fetch_one(m) for m in top])
    cached_count = sum(1 for v in _cache.values() if v["poster_url"])
    print(f"[TMDB] Pre-warm complete — {cached_count}/{len(top)} posters cached.")
