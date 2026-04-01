import { useState } from "react";
import { api } from "../api/client";
import MovieSearchInput from "../components/MovieSearchInput";
import MovieCard from "../components/MovieCard";
import Spinner from "../components/Spinner";
import styles from "./SurprisePage.module.css";

const MAX_SELECTIONS = 5;
const RANDOM_POOL_SIZE = 100;
const PICK_COUNT = 6;

function pickRandom(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, arr.length));
}

export default function SurprisePage() {
  // ── Quick mode state ──────────────────────────────────────────
  const [randomPool, setRandomPool] = useState([]);
  const [randomPicks, setRandomPicks] = useState([]);
  const [randomLoading, setRandomLoading] = useState(false);
  const [randomError, setRandomError] = useState(null);

  async function handleQuickSurprise() {
    setRandomError(null);

    // Pool is already loaded — just re-shuffle instantly
    if (randomPool.length > 0) {
      setRandomPicks(pickRandom(randomPool, PICK_COUNT));
      return;
    }

    // First click: fetch popular movies to build the pool
    setRandomLoading(true);
    try {
      const movies = await api.getPopular(RANDOM_POOL_SIZE);
      setRandomPool(movies);
      setRandomPicks(pickRandom(movies, PICK_COUNT));
    } catch (e) {
      setRandomError(e.message);
    } finally {
      setRandomLoading(false);
    }
  }

  // ── Focused mode state ────────────────────────────────────────
  const [selections, setSelections] = useState([]);
  const [pool, setPool] = useState([]);
  const [picks, setPicks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasRecommended, setHasRecommended] = useState(false);

  function addMovie(movie) {
    if (selections.length >= MAX_SELECTIONS) return;
    if (selections.some((m) => m.id === movie.id)) return;
    setSelections((prev) => [...prev, movie]);
    setPicks([]);
    setPool([]);
    setHasRecommended(false);
  }

  function removeMovie(id) {
    setSelections((prev) => prev.filter((m) => m.id !== id));
    setPicks([]);
    setPool([]);
    setHasRecommended(false);
  }

  async function handleRecommend() {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        selections.map((m) => api.getSimilar(m.id, 20))
      );
      const selectedIds = new Set(selections.map((m) => m.id));
      const seen = new Set();
      const newPool = results.flat().filter((m) => {
        if (selectedIds.has(m.id) || seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      });
      setPool(newPool);
      setPicks(pickRandom(newPool, PICK_COUNT));
      setHasRecommended(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleReroll() {
    setPicks(pickRandom(pool, PICK_COUNT));
  }

  const cleanTitle = (title) => title.replace(/\s*\(\d{4}\)$/, "");
  const year = (title) => title.match(/\((\d{4})\)$/)?.[1];

  const canRecommend = selections.length > 0 && !loading;
  const canReroll = pool.length > 0 && !loading;

  return (
    <div className={styles.page}>
      {/* Page header */}
      <div className={styles.header}>
        <h1 className={styles.title}>✨ Surprise Me!</h1>
      </div>

      {/* ── Quick mode ─────────────────────────────────────────── */}
      <section className={styles.modeSection}>
        <div className={styles.modeHeader}>
          <span className={styles.modeBadge}>Quick Pick</span>
          <p className={styles.modeDesc}>
            Not sure where to start? Let us pick for you instantly.
          </p>
        </div>

        <div className={styles.quickActions}>
          <button
            className={styles.quickBtn}
            onClick={handleQuickSurprise}
            disabled={randomLoading}
          >
            {randomLoading
              ? "Finding movies…"
              : randomPicks.length > 0
              ? "🎲 Pick Again"
              : "🎲 Pick for Me!"}
          </button>
        </div>

        {randomLoading && <Spinner />}
        {randomError && <p className={styles.error}>{randomError}</p>}

        {!randomLoading && randomPicks.length > 0 && (
          <div className={styles.resultsGrid}>
            {randomPicks.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      {/* ── Divider ─────────────────────────────────────────────── */}
      <div className={styles.divider}>
        <span className={styles.dividerLabel}>or go focused</span>
      </div>

      {/* ── Focused mode ────────────────────────────────────────── */}
      <section className={styles.modeSection}>
        <div className={styles.modeHeader}>
          <span className={styles.modeBadge}>Focused Pick</span>
          <p className={styles.modeDesc}>
            Pick up to {MAX_SELECTIONS} movies you like and we'll find similar ones.
          </p>
        </div>

        <div className={styles.searchSection}>
          <MovieSearchInput onSelect={addMovie} disabledIds={selections.map((m) => m.id)} />
          {selections.length >= MAX_SELECTIONS && (
            <p className={styles.limitNote}>
              Max of {MAX_SELECTIONS} movies reached. Remove one to add another.
            </p>
          )}
        </div>

        {selections.length > 0 && (
          <div className={styles.selectionsSection}>
            <div className={styles.selectionsHeader}>
              <span className={styles.selectionsLabel}>Your selections</span>
              <span className={styles.selectionsCount}>
                {selections.length} / {MAX_SELECTIONS}
              </span>
            </div>
            <ul className={styles.selectionsList}>
              {selections.map((movie) => (
                <li key={movie.id} className={styles.selectionChip}>
                  <div className={styles.chipInfo}>
                    <span className={styles.chipTitle}>{cleanTitle(movie.title)}</span>
                    {year(movie.title) && (
                      <span className={styles.chipYear}>{year(movie.title)}</span>
                    )}
                  </div>
                  <button
                    className={styles.chipRemove}
                    onClick={() => removeMovie(movie.id)}
                    aria-label={`Remove ${cleanTitle(movie.title)}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.actions}>
          <button
            className={styles.recommendBtn}
            onClick={handleRecommend}
            disabled={!canRecommend}
          >
            {loading
              ? "Finding movies…"
              : hasRecommended
              ? "Recommend Again"
              : "Recommend!"}
          </button>
          {canReroll && (
            <button className={styles.rerollBtn} onClick={handleReroll}>
              🎲 Reroll
            </button>
          )}
        </div>

        {loading && <Spinner />}
        {error && <p className={styles.error}>{error}</p>}

        {!loading && picks.length > 0 && (
          <section className={styles.results}>
            <h2 className={styles.resultsTitle}>Your next watches</h2>
            <div className={styles.resultsGrid}>
              {picks.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
            {pool.length <= 3 && (
              <p className={styles.poolNote}>
                Only {pool.length} unique match{pool.length !== 1 ? "es" : ""} found — try
                adding more movies for more variety.
              </p>
            )}
          </section>
        )}

        {!loading && hasRecommended && picks.length === 0 && (
          <p className={styles.emptyNote}>
            Unable to find any recommendations. Try adding more movies.
          </p>
        )}
      </section>
    </div>
  );
}
