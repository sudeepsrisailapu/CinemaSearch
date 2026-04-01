import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import GenreChip from "../components/GenreChip";
import MovieGrid from "../components/MovieGrid";
import Spinner from "../components/Spinner";
import styles from "./MovieDetail.module.css";

export default function MovieDetail() {
  const { id } = useParams();
  const movieId = Number(id);

  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    Promise.all([api.getMovie(movieId), api.getSimilar(movieId, 10)])
      .then(([m, s]) => {
        setMovie(m);
        setSimilar(s);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [movieId]);

  if (loading) return <Spinner />;

  if (error) {
    return (
      <div className={styles.page}>
        <p className={styles.error}>{error}</p>
        <Link to="/" className={styles.back}>← Back to Home</Link>
      </div>
    );
  }

  const year = movie.title.match(/\((\d{4})\)$/)?.[1];
  const cleanTitle = movie.title.replace(/\s*\(\d{4}\)$/, "");
  const initials = cleanTitle
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>← Back to Home</Link>

      {/* Movie header */}
      <div className={styles.header}>
        <div className={styles.poster}>
          {movie.poster_url ? (
            <img src={movie.poster_url} alt={cleanTitle} className={styles.posterImg} />
          ) : (
            <span className={styles.initials}>{initials}</span>
          )}
        </div>

        <div className={styles.meta}>
          <h1 className={styles.title}>{cleanTitle}</h1>
          {year && <p className={styles.year}>{year}</p>}

          <div className={styles.genres}>
            {movie.genres.map((g) => (
              <GenreChip key={g} genre={g} />
            ))}
          </div>

          {/* TMDB overview / description */}
          {movie.overview && (
            <p className={styles.overview}>{movie.overview}</p>
          )}

          {movie.rating_count > 0 && (
            <p className={styles.ratings}>
              <span className={styles.ratingNum}>{movie.rating_count.toLocaleString()}</span> ratings
            </p>
          )}

          {movie.tags && movie.tags.length > 0 && (
            <div className={styles.tagsSection}>
              <p className={styles.tagsLabel}>Tags</p>
              <div className={styles.tags}>
                {movie.tags.slice(0, 20).map((tag) => (
                  <span key={tag} className={styles.tag}>{tag}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Similar movies */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Similar Movies</h2>
        <MovieGrid movies={similar} emptyMessage="No similar movies found." />
      </section>
    </div>
  );
}
