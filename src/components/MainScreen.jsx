import { useState } from "react";
import { LCLogo } from "./LCLogo";
import { StatsRow } from "./StatsRow";
import { TodayStatus } from "./TodayStatus";
import { Calendar } from "./Calendar";
import { DayDetail } from "./DayDetail";
import { formatDate, calcStreak, countMonth } from "../utils/dates";
import styles from "../styles/MainScreen.module.css";

function RefreshIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path
        d="M13.5 8A5.5 5.5 0 1 1 8 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 1l2.5 1.5L8 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path
        d="M6 2H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3M10 11l3-3-3-3M13 8H6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MainScreen({
  user,
  submissions,
  syncStatus,
  onSync,
  onLogout,
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(null); // { dateStr, problems }

  function prevMonth() {
    setSelectedDay(null);
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    setSelectedDay(null);
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  function goToToday() {
    setSelectedDay(null);
    setYear(now.getFullYear());
    setMonth(now.getMonth());
  }

  const todayStr = formatDate(now);
  const todayCount = submissions[todayStr]?.length ?? 0;
  const monthCount = countMonth(submissions, year, month);
  const streak = calcStreak(submissions);

  return (
    <div className={styles.screen}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <LCLogo size={22} />
          <div>
            <div className={styles.username}>{user.username}</div>
            <div className={styles.subtext}>LeetCode Tracker</div>
          </div>
        </div>
        <div className={styles.actions}>
          <button
            className={styles.iconBtn}
            title="Sync submissions"
            onClick={() => onSync(user.username)}
          >
            <RefreshIcon />
          </button>
          <button className={styles.iconBtn} title="Logout" onClick={onLogout}>
            <LogoutIcon />
          </button>
        </div>
      </div>

      <TodayStatus todayCount={todayCount} />

      {/* Stats */}
      <StatsRow
        todayCount={todayCount}
        monthCount={monthCount}
        streak={streak}
      />

      {/* Calendar */}
      <Calendar
        year={year}
        month={month}
        submissions={submissions}
        onDayClick={(dateStr, problems) =>
          setSelectedDay({ dateStr, problems })
        }
        onPrevMonth={prevMonth}
        onNextMonth={nextMonth}
        onToday={goToToday}
      />

      {/* Day detail */}
      {selectedDay && (
        <DayDetail
          dateStr={selectedDay.dateStr}
          problems={selectedDay.problems}
          onClose={() => setSelectedDay(null)}
        />
      )}

      {/* Sync status toast */}
      {syncStatus && (
        <div className={`${styles.syncStatus} ${styles[syncStatus.type]}`}>
          {syncStatus.msg}
        </div>
      )}
    </div>
  );
}
