import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import styles from "./MovieSearchInput.module.css";

export default function MovieSearchInput({ onSelect, disabledIds = [] }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  // Debounced search
  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(() => {
      api.searchMovies(query, 8).then((results) => {
        setSuggestions(results);
        setOpen(results.length > 0);
      });
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(movie) {
    if (!disabledIds.includes(movie.id)) {
      onSelect(movie);
    }
    setQuery("");
    setSuggestions([]);
    setOpen(false);
  }

  const year = (title) => title.match(/\((\d{4})\)$/)?.[1];
  const cleanTitle = (title) => title.replace(/\s*\(\d{4}\)$/, "");

  return (
    <div className={styles.container} ref={containerRef}>
      <div className={styles.inputWrapper}>
        <svg className={styles.icon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search and add a movie…"
          className={styles.input}
          aria-label="Search movies to add"
          autoComplete="off"
        />
        {query && (
          <button className={styles.clearBtn} onClick={() => { setQuery(""); setOpen(false); }} aria-label="Clear">
            ×
          </button>
        )}
      </div>

      {open && (
        <ul className={styles.dropdown} role="listbox">
          {suggestions.map((movie) => {
            const disabled = disabledIds.includes(movie.id);
            return (
              <li
                key={movie.id}
                className={`${styles.option} ${disabled ? styles.optionDisabled : ""}`}
                role="option"
                aria-disabled={disabled}
                onClick={() => !disabled && handleSelect(movie)}
              >
                <div className={styles.optionTitle}>{cleanTitle(movie.title)}</div>
                <div className={styles.optionMeta}>
                  {year(movie.title) && <span className={styles.year}>{year(movie.title)}</span>}
                  <span className={styles.genres}>{movie.genres.slice(0, 2).join(", ")}</span>
                  {disabled && <span className={styles.added}>Added</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
