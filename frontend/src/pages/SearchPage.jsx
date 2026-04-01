import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../api/client";
import MovieGrid from "../components/MovieGrid";
import Spinner from "../components/Spinner";
import styles from "./SearchPage.module.css";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    setSearched(false);
    api
      .searchMovies(query, 40)
      .then(setResults)
      .finally(() => {
        setLoading(false);
        setSearched(true);
      });
  }, [query]);

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>← Back to Home</Link>

      <h1 className={styles.heading}>
        {query ? (
          <>
            Results for <span className={styles.query}>"{query}"</span>
          </>
        ) : (
          "Search"
        )}
      </h1>

      {loading ? (
        <Spinner />
      ) : searched ? (
        results.length === 0 ? (
          <p className={styles.empty}>No movies matched "{query}". Try a different title.</p>
        ) : (
          <>
            <p className={styles.count}>{results.length} result{results.length !== 1 ? "s" : ""}</p>
            <MovieGrid movies={results} />
          </>
        )
      ) : null}
    </div>
  );
}
