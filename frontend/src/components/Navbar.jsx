import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useState } from "react";
import GenreDropdown from "./GenreDropdown";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const isHome = location.pathname === "/";
  const isSurprise = location.pathname === "/surprise";
  const selectedGenre = searchParams.get("genre");

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
      setQuery("");
    }
  }

  function handleGenreChange(genre) {
    if (genre) {
      setSearchParams({ genre });
    } else {
      setSearchParams({});
    }
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.leftGroup}>
        <Link to="/" className={styles.logo}>
          CinemaSearch
        </Link>

        <Link
          to="/surprise"
          className={`${styles.surpriseLink} ${isSurprise ? styles.surpriseLinkActive : ""}`}
        >
          ✨ Surprise Me!
        </Link>

        {isHome && (
          <GenreDropdown selected={selectedGenre} onChange={handleGenreChange} />
        )}
      </div>

      <form onSubmit={handleSearch} className={styles.searchForm}>
        <input
          type="text"
          placeholder="Search movies…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={styles.searchInput}
          aria-label="Search movies"
        />
        <button type="submit" className={styles.searchBtn} aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </form>
    </nav>
  );
}
