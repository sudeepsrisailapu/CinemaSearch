import { useEffect, useState } from "react";
import { api } from "../api/client";
import GenreChip from "./GenreChip";
import styles from "./GenreFilter.module.css";

export default function GenreFilter({ selected, onChange }) {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    api.getGenres().then((data) => setGenres(data.map((g) => g.name)));
  }, []);

  return (
    <div className={styles.container}>
      <GenreChip
        genre="All"
        active={!selected}
        onClick={() => onChange(null)}
        clickable
      />
      {genres.map((g) => (
        <GenreChip
          key={g}
          genre={g}
          active={selected === g}
          onClick={() => onChange(selected === g ? null : g)}
          clickable
        />
      ))}
    </div>
  );
}
