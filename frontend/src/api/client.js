const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function apiFetch(path, params = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, v);
    }
  });
  const res = await fetch(url.toString());
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  getPopular: (limit = 20) => apiFetch("/popular", { limit }),
  listMovies: (genre, skip = 0, limit = 10000) =>
    apiFetch("/movies", { genre, skip, limit }),
  getMovie: (id) => apiFetch(`/movies/${id}`),
  getSimilar: (id, limit = 10) => apiFetch(`/movies/${id}/similar`, { limit }),
  searchMovies: (q, limit = 20) => apiFetch("/movies/search", { q, limit }),
  getGenres: () => apiFetch("/genres"),
};
