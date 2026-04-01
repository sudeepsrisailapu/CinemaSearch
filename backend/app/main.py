import asyncio
import re
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Load TMDB_API_KEY and any other vars from backend/.env before use
load_dotenv()

from app.data_loader import load_data, DataStore
from app.recommender import recommender
from app.models import Movie, MovieDetail, Genre
from app.tmdb import enrich, get_cached, prewarm

_store: DataStore | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _store
    _store = load_data()
    recommender.initialize(_store)
    # Launch poster pre-warm as a background task.
    # The server is immediately ready to handle requests while this runs.
    asyncio.create_task(prewarm(_store.get_all_movies(), limit=50))
    yield
    _store = None


app = FastAPI(
    title="Movie Recommender API",
    description="Content-based movie recommendations powered by MovieLens",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_store() -> DataStore:
    if _store is None:
        raise HTTPException(status_code=503, detail="Data store not ready")
    return _store


def _strip_year(title: str) -> tuple[str, str | None]:
    """Return (clean_title, year_string) parsed from a MovieLens title."""
    m = re.search(r"\((\d{4})\)$", title)
    clean = re.sub(r"\s*\(\d{4}\)$", "", title).strip()
    return clean, (m.group(1) if m else None)


def _movie_with_cache(m: dict) -> Movie:
    """Build a Movie response object, attaching any cached poster URL."""
    cached = get_cached(m["id"])
    return Movie(
        id=m["id"],
        title=m["title"],
        genres=m["genres"],
        poster_url=cached["poster_url"],
    )


@app.get("/health")
def health():
    return {"status": "ok", "movies": _store.movie_count() if _store else 0}


@app.get("/genres", response_model=list[Genre])
def list_genres():
    """Return all distinct genres."""
    store = _get_store()
    return [Genre(name=g) for g in store.get_all_genres()]


async def _enrich_batch(movies: list[dict]) -> None:
    """
    Concurrently enrich all movies in a list, hitting TMDB only for cache misses.
    A semaphore caps concurrent TMDB requests to stay under the free-tier rate limit
    (40 req/10s), which matters when large genre pages request hundreds of movies.
    """
    sem = asyncio.Semaphore(10)

    async def _fetch(m: dict) -> None:
        async with sem:
            await enrich(m["id"], *_strip_year(m["title"]))

    await asyncio.gather(*[_fetch(m) for m in movies])


@app.get("/popular", response_model=list[Movie])
async def get_popular(background_tasks: BackgroundTasks, limit: int = 20):
    """Return most-rated movies instantly; enrich any uncached posters in background."""
    results = recommender.get_popular(limit=limit)
    background_tasks.add_task(_enrich_batch, results)
    return [_movie_with_cache(m) for m in results]


@app.get("/movies/search", response_model=list[Movie])
async def search_movies(background_tasks: BackgroundTasks, q: str, limit: int = 20):
    """Search movies by title instantly; enrich any uncached posters in background."""
    results = recommender.search(q, limit=limit)
    background_tasks.add_task(_enrich_batch, results)
    return [_movie_with_cache(m) for m in results]


@app.get("/movies", response_model=list[Movie])
async def list_movies(background_tasks: BackgroundTasks, genre: str | None = None, skip: int = 0, limit: int = 10000):
    """Return all movies instantly; enrich any uncached posters in background."""
    store = _get_store()
    movies = store.get_all_movies(genre=genre)[skip : skip + limit]
    background_tasks.add_task(_enrich_batch, movies)
    return [_movie_with_cache(m) for m in movies]


@app.get("/movies/{movie_id}", response_model=MovieDetail)
async def get_movie(movie_id: int):
    """Get full movie details including poster and overview from TMDB."""
    store = _get_store()
    movie = store.get_movie(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    clean, year = _strip_year(movie["title"])
    tmdb = await enrich(movie_id, clean, year)

    return MovieDetail(
        id=movie["id"],
        title=movie["title"],
        genres=movie["genres"],
        tags=movie.get("tags", []),
        rating_count=movie.get("rating_count", 0),
        poster_url=tmdb["poster_url"],
        overview=tmdb["overview"],
    )


@app.get("/movies/{movie_id}/similar", response_model=list[Movie])
async def get_similar(background_tasks: BackgroundTasks, movie_id: int, limit: int = 10):
    """Return similar movies instantly; enrich any uncached posters in background."""
    store = _get_store()
    if not store.get_movie(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    results = recommender.get_similar(movie_id, k=limit)
    background_tasks.add_task(_enrich_batch, results)
    return [_movie_with_cache(m) for m in results]
