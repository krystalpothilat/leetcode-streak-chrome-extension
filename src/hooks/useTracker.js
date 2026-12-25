import { useState, useEffect, useCallback } from "react";
import { sendMsg } from "../utils/messaging";

export function useTracker() {
  const [user, setUser] = useState(null);
  const [submissions, setSubmissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState(null);

  // ── Sync ───────────────────────────────────────────────────────────────────
  const sync = useCallback(async (username) => {
    setSyncStatus({ msg: "Syncing with LeetCode…", type: "loading" });
    try {
      const result = await sendMsg("FETCH_SUBMISSIONS", username);
      if (result?.error) throw new Error(result.error);
      setSyncStatus(
        result.count > 0
          ? {
              msg: `Synced — ${result.count} recent submissions`,
              type: "success",
            }
          : {
              msg: "No public solves found — check your username",
              type: "error",
            },
      );
    } catch {
      setSyncStatus({
        msg: "Sync failed — couldn't reach LeetCode",
        type: "error",
      });
    }
    setTimeout(() => setSyncStatus(null), 3500);
  }, []);

  // ── Bootstrap: show stored data right away, then sync ──────────────────────
  useEffect(() => {
    chrome.storage.local.get(["user", "submissions"], (result) => {
      if (chrome.runtime.lastError) {
        console.error("[LCTracker]", chrome.runtime.lastError);
      } else {
        setSubmissions(result.submissions || {});
        if (result.user?.username) {
          setUser(result.user);
          sync(result.user.username);
        }
      }
      setLoading(false);
    });
  }, [sync]);

  // ── Keep the popup current whenever saved submissions change ───────────────
  useEffect(() => {
    function handleChange(changes, area) {
      if (area === "local" && changes.submissions) {
        setSubmissions(changes.submissions.newValue || {});
      }
    }
    chrome.storage.onChanged.addListener(handleChange);
    return () => chrome.storage.onChanged.removeListener(handleChange);
  }, []);

  // ── Auth ───────────────────────────────────────────────────────────────────
  const login = useCallback(
    async (username) => {
      const userData = { username };
      chrome.storage.local.set({ user: userData });
      setUser(userData);
      await sync(username);
    },
    [sync],
  );

  const logout = useCallback(() => {
    chrome.storage.local.remove("user");
    setUser(null);
  }, []);

  return { user, submissions, loading, syncStatus, login, logout, sync };
}
