"""
Content-based recommendation engine using TF-IDF + cosine similarity.

Movie profile = genre tokens + user tags combined as a text document.
"""

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.data_loader import DataStore


class ContentRecommender:
    def __init__(self):
        self._store: DataStore | None = None
        self._movie_ids: list[int] = []
        self._tfidf_matrix = None
        self._vectorizer: TfidfVectorizer | None = None

    def initialize(self, store: DataStore) -> None:
        self._store = store
        self._movie_ids = store.all_movie_ids()

        # Build a text profile for every movie
        profiles: list[str] = []
        for mid in self._movie_ids:
            movie = store.get_movie(mid)
            genre_tokens = " ".join(g.replace("-", "").replace(" ", "") for g in movie["genres"])
            tag_tokens = " ".join(movie.get("tags", []))
            profiles.append(f"{genre_tokens} {tag_tokens}".strip())

        self._vectorizer = TfidfVectorizer(
            analyzer="word",
            min_df=1,
            stop_words="english",
            ngram_range=(1, 2),
        )
        self._tfidf_matrix = self._vectorizer.fit_transform(profiles)

    def get_similar(self, movie_id: int, k: int = 10) -> list[dict]:
        """Return top-k movies most similar to movie_id (excluding itself)."""
        if self._store is None or self._tfidf_matrix is None:
            return []
        if movie_id not in self._movie_ids:
            return []

        idx = self._movie_ids.index(movie_id)
        movie_vec = self._tfidf_matrix[idx]
        scores = cosine_similarity(movie_vec, self._tfidf_matrix).flatten()
        scores[idx] = -1  # exclude self

        top_indices = np.argsort(scores)[::-1][:k]
        results = []
        for i in top_indices:
            if scores[i] > 0:
                mid = self._movie_ids[int(i)]
                results.append(self._store.get_movie(mid))
        return results

    def get_popular(self, limit: int = 20) -> list[dict]:
        """Return movies sorted by rating count descending."""
        if self._store is None:
            return []
        movies = self._store.get_all_movies()
        return sorted(movies, key=lambda m: m["rating_count"], reverse=True)[:limit]

    def search(self, query: str, limit: int = 20) -> list[dict]:
        """Case-insensitive title search."""
        if self._store is None:
            return []
        q = query.lower().strip()
        matches = [
            m for m in self._store.get_all_movies() if q in m["title"].lower()
        ]
        return matches[:limit]


# Singleton instance imported by main.py
recommender = ContentRecommender()
