import styles from "../styles/TodayStatus.module.css";

export function TodayStatus({ todayCount }) {
  const done = todayCount > 0;

  return (
    <div className={`${styles.status} ${done ? styles.done : styles.pending}`}>
      {done
        ? "✓ Today is complete"
        : "○ Not complete yet: solve 1 problem today"}
    </div>
  );
}
