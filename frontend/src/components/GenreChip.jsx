import styles from "./GenreChip.module.css";

export default function GenreChip({ genre, small = false, active = false, onClick }) {
  return (
    <span
      className={`${styles.chip} ${small ? styles.small : ""} ${active ? styles.active : ""} ${onClick ? styles.clickable : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
    >
      {genre}
    </span>
  );
}
