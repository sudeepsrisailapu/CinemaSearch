"""
Load and index MovieLens CSV files into an in-memory data store.

Expected files in backend/data/:
  - movies.csv   : movieId, title, genres (pipe-separated genres)
  - ratings.csv  : userId, movieId, rating, timestamp
  - tags.csv     : userId, movieId, tag, timestamp
"""

import os
from pathlib import Path

import pandas as pd

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class DataStore:
    def __init__(self, movies: dict, genres: list[str]):
        self._movies = movies  # {movie_id: {...}}
        self._genres = genres
        # sorted list of movie dicts for fast listing
        self._movie_list = sorted(movies.values(), key=lambda m: m["title"])

    def get_movie(self, movie_id: int) -> dict | None:
        return self._movies.get(movie_id)

    def get_all_movies(self, genre: str | None = None) -> list[dict]:
        if genre:
            return [m for m in self._movie_list if genre in m["genres"]]
        return self._movie_list

    def get_all_genres(self) -> list[str]:
        return self._genres

    def all_movie_ids(self) -> list[int]:
        return list(self._movies.keys())

    def movie_count(self) -> int:
        return len(self._movies)


def load_data() -> DataStore:
    movies_path = DATA_DIR / "movies.csv"
    ratings_path = DATA_DIR / "ratings.csv"
    tags_path = DATA_DIR / "tags.csv"

    if not movies_path.exists():
        raise FileNotFoundError(
            f"movies.csv not found in {DATA_DIR}. "
            "Please download the MovieLens ml-latest-small dataset from "
            "https://grouplens.org/datasets/movielens/ and unzip its contents into backend/data/"
        )

    movies_df = pd.read_csv(movies_path)

    # Build rating_count per movie
    rating_counts: dict[int, int] = {}
    if ratings_path.exists():
        ratings_df = pd.read_csv(ratings_path)
        rating_counts = ratings_df.groupby("movieId").size().to_dict()

    # Build aggregated tags per movie
    movie_tags: dict[int, list[str]] = {}
    if tags_path.exists():
        tags_df = pd.read_csv(tags_path)
        for movie_id, group in tags_df.groupby("movieId"):
            # Deduplicate tags, lowercase
            unique_tags = list({t.lower().strip() for t in group["tag"].dropna().astype(str)})
            movie_tags[int(movie_id)] = unique_tags

    movies: dict[int, dict] = {}
    all_genres: set[str] = set()

    for _, row in movies_df.iterrows():
        movie_id = int(row["movieId"])
        title = str(row["title"])
        raw_genres = str(row["genres"])

        genres = (
            []
            if raw_genres == "(no genres listed)"
            else [g.strip() for g in raw_genres.split("|")]
        )
        all_genres.update(genres)

        movies[movie_id] = {
            "id": movie_id,
            "title": title,
            "genres": genres,
            "tags": movie_tags.get(movie_id, []),
            "rating_count": rating_counts.get(movie_id, 0),
        }

    sorted_genres = sorted(all_genres)
    return DataStore(movies, sorted_genres)
