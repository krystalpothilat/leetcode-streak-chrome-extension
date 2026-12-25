import styles from "../styles/DayDetail.module.css";

const DIFF_CLASS = {
  Easy: styles.easy,
  Medium: styles.medium,
  Hard: styles.hard,
};

function ProblemItem({ problem }) {
  const diff = problem.difficulty || "unknown";
  const time = problem.timestamp
    ? new Date(problem.timestamp).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  return (
    <div className={styles.item}>
      <div className={`${styles.dot} ${DIFF_CLASS[diff] || styles.unknown}`} />
      <div className={styles.info}>
        <div className={styles.title}>{problem.title}</div>
        <div className={styles.meta}>
          {problem.language && (
            <span className={styles.lang}>{problem.language}</span>
          )}
          {time && <span className={styles.time}>{time}</span>}
        </div>
      </div>
      <div className={styles.links}>
        <a
          href={problem.url}
          target="_blank"
          rel="noreferrer"
          className={styles.linkBtn}
          title="View problem"
        >
          ↗
        </a>
        {problem.submissionUrl && (
          <a
            href={problem.submissionUrl}
            target="_blank"
            rel="noreferrer"
            className={`${styles.linkBtn} ${styles.submission}`}
            title="View submission"
          >
            ✓
          </a>
        )}
      </div>
    </div>
  );
}

export function DayDetail({ dateStr, problems, onClose }) {
  if (!dateStr) return null;

  const label = new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const sorted = [...problems].sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.date}>{label}</span>
        <button className={styles.closeBtn} onClick={onClose}>
          ✕
        </button>
      </div>
      <div className={styles.list}>
        {sorted.map((p, i) => (
          <ProblemItem key={p.slug + i} problem={p} />
        ))}
      </div>
    </div>
  );
}
