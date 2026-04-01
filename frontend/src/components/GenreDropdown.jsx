import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import styles from "./GenreDropdown.module.css";

export default function GenreDropdown({ selected, onChange }) {
  const [genres, setGenres] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    api.getGenres().then((data) => setGenres(data.map((g) => g.name)));
  }, []);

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

  function select(genre) {
    onChange(genre);
    setOpen(false);
  }

  const label = selected || "All Genres";

  return (
    <div className={styles.container} ref={containerRef}>
      <button
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={styles.label}>{label}</span>
        <svg
          className={`${styles.chevron} ${open ? styles.chevronUp : ""}`}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <ul className={styles.menu} role="listbox">
          <li
            className={`${styles.option} ${!selected ? styles.optionActive : ""}`}
            role="option"
            aria-selected={!selected}
            onClick={() => select(null)}
          >
            All Genres
          </li>
          {genres.map((g) => (
            <li
              key={g}
              className={`${styles.option} ${selected === g ? styles.optionActive : ""}`}
              role="option"
              aria-selected={selected === g}
              onClick={() => select(g)}
            >
              {g}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
