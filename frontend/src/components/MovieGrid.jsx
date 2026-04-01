import MovieCard from "./MovieCard";
import styles from "./MovieGrid.module.css";

export default function MovieGrid({ movies, emptyMessage = "No movies found." }) {
  if (!movies || movies.length === 0) {
    return <p className={styles.empty}>{emptyMessage}</p>;
  }
  return (
    <div className={styles.grid}>
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
