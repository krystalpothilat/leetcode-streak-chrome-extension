/**
 * Returns "YYYY-MM-DD" for a given Date (local time).
 */
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Calculates the current streak in days.
 * Counts backwards from today; today counts even if no submissions yet.
 */
export function calcStreak(submissions) {
  const todayStr = formatDate(new Date());
  let streak = 0;
  const cursor = new Date();

  for (let i = 0; i < 366; i++) {
    const key = formatDate(cursor);
    const hasSubs = submissions[key]?.length > 0;

    if (!hasSubs && key !== todayStr) break;
    if (hasSubs) streak++;

    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

/**
 * Returns the number of submissions in a given year/month (0-indexed).
 */
export function countMonth(submissions, year, month) {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  return Object.entries(submissions)
    .filter(([date]) => date.startsWith(prefix))
    .reduce((sum, [, subs]) => sum + subs.length, 0);
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
