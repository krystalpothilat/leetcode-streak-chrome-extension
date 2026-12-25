import styles from "../styles/StatsRow.module.css";

export function StatsRow({ todayCount, monthCount, streak }) {
  return (
    <div className={styles.row}>
      <div className={`${styles.chip} ${styles.today}`}>
        <span className={styles.num}>{todayCount}</span>
        <span className={styles.label}>today</span>
      </div>
      <div className={styles.chip}>
        <span className={styles.num}>{monthCount}</span>
        <span className={styles.label}>this month</span>
      </div>
      <div className={styles.chip}>
        <span className={styles.num}>{streak}</span>
        <span className={styles.label}>day streak</span>
      </div>
    </div>
  );
}
