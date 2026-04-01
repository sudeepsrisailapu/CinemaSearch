import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import MovieGrid from "../components/MovieGrid";
import SkeletonGrid from "../components/SkeletonGrid";
import styles from "./Home.module.css";

export default function Home() {
  const [searchParams] = useSearchParams();
  const selectedGenre = searchParams.get("genre");

  const [popular, setPopular] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loadingPopular, setLoadingPopular] = useState(true);
  const [loadingBrowse, setLoadingBrowse] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getPopular(20)
      .then(setPopular)
      .catch((e) => setError(e.message))
      .finally(() => setLoadingPopular(false));
  }, []);

  useEffect(() => {
    if (selectedGenre) {
      setLoadingBrowse(true);
      api
        .listMovies(selectedGenre, 0, 10000)
        .then(setFiltered)
        .finally(() => setLoadingBrowse(false));
    } else {
      setFiltered([]);
    }
  }, [selectedGenre]);

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Discover your next <span className={styles.accent}>watch!</span>
          </h1>
          <p className={styles.heroSub}>powered by MovieLens</p>
        </div>
      </section>

      {/* Genre results */}
      {selectedGenre ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{selectedGenre}</h2>
          {loadingBrowse ? (
            <SkeletonGrid count={20} />
          ) : (
            <MovieGrid movies={filtered} emptyMessage={`No ${selectedGenre} movies found.`} />
          )}
        </section>
      ) : (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Popular Movies</h2>
          {loadingPopular ? <SkeletonGrid count={20} /> : <MovieGrid movies={popular} />}
        </section>
      )}
    </div>
  );
}
