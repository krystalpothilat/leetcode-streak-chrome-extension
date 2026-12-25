import { useMemo } from "react";
import { formatDate, MONTH_NAMES } from "../utils/dates";
import styles from "../styles/Calendar.module.css";

const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function Calendar({
  year,
  month,
  submissions,
  onDayClick,
  onPrevMonth,
  onNextMonth,
  onToday,
}) {
  const today = formatDate(new Date());
  const isCurrentMonth = today.startsWith(
    `${year}-${String(month + 1).padStart(2, "0")}-`,
  );

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const now = new Date();

    const cells = [];

    // leading empty cells
    for (let i = 0; i < firstDay; i++) {
      cells.push({ type: "empty", key: `empty-${i}` });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const daySubs = submissions[dateStr] || [];
      const isToday = dateStr === today;
      const isFuture = new Date(dateStr + "T23:59:59") > now && !isToday;

      cells.push({
        type: "day",
        key: dateStr,
        d,
        dateStr,
        daySubs,
        isToday,
        isFuture,
        hasSubs: daySubs.length > 0,
      });
    }

    return cells;
  }, [year, month, submissions, today]);

  return (
    <div className={styles.section}>
      <div className={styles.nav}>
        <button className={styles.navBtn} onClick={onPrevMonth}>
          ‹
        </button>
        <span className={styles.monthLabel}>
          {MONTH_NAMES[month]} {year}
        </span>
        <div className={styles.navRight}>
          {!isCurrentMonth && (
            <button className={styles.todayBtn} onClick={onToday}>
              Today
            </button>
          )}
          <button className={styles.navBtn} onClick={onNextMonth}>
            ›
          </button>
        </div>
      </div>

      <div className={styles.dow}>
        {DOW.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className={styles.grid}>
        {days.map((cell) => {
          if (cell.type === "empty") {
            return <div key={cell.key} className={styles.empty} />;
          }

          const cls = [
            styles.day,
            cell.isToday && styles.isToday,
            cell.hasSubs && styles.hasSubs,
            !cell.hasSubs && !cell.isFuture && !cell.isToday && styles.inactive,
            cell.isFuture && styles.future,
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div
              key={cell.key}
              className={cls}
              title={
                cell.hasSubs
                  ? `${cell.daySubs.length} problem${cell.daySubs.length > 1 ? "s" : ""} solved`
                  : undefined
              }
              onClick={
                cell.hasSubs
                  ? () => onDayClick(cell.dateStr, cell.daySubs)
                  : undefined
              }
            >
              {cell.d}
              {cell.hasSubs && cell.daySubs.length > 1 && (
                <span className={styles.multiDot} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
