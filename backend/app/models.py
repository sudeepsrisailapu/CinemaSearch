from pydantic import BaseModel


class Movie(BaseModel):
    id: int
    title: str
    genres: list[str]
    poster_url: str | None = None


class MovieDetail(Movie):
    tags: list[str] = []
    rating_count: int = 0
    overview: str | None = None


class Genre(BaseModel):
    name: str
