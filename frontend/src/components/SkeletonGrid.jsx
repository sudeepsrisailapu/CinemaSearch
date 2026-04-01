import styles from "./SkeletonGrid.module.css";

export default function SkeletonGrid({count = 10}){
    return (
        <div className={styles.grid}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className={styles.card}>
                <div className={styles.poster} />
                <div className={styles.info}>
                    <div className={styles.line} />
                    <div className={styles.lineShort} />
                </div>
            </div>
            ))}
        </div>
    );
}