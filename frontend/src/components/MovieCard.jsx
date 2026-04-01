import { Link } from "react-router-dom";
import GenreChip from "./GenreChip";
import styles from "./MovieCard.module.css";

export default function MovieCard({ movie }) {
  const year = movie.title.match(/\((\d{4})\)$/)?.[1];
  const cleanTitle = movie.title.replace(/\s*\(\d{4}\)$/, "");
  const initials = cleanTitle
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

    return (
      <Link
        to={`/movies/${movie.id}`}
        className={`${styles.card} ${movie.poster_url ? styles.cardWithPoster : ""}`}
      >
        <div className={styles.poster}>
          {movie.poster_url ? (
            <img src={movie.poster_url} alt={cleanTitle} className={styles.posterImg} />
          ) : (
            <span className={styles.initials}>{initials}</span>
          )}
        </div>
        <div className={styles.info}>
          <h3 className={styles.title}>{cleanTitle}</h3>
          {year && <span className={styles.year}>{year}</span>}
          <div className={styles.genres}>
            {movie.genres.slice(0, 3).map((g) => (
              <GenreChip key={g} genre={g} small />
            ))}
          </div>
        </div>
      </Link>
    );
}
