import { useState } from "react";
import { LCLogo } from "./LCLogo";
import styles from "../styles/LoginScreen.module.css";

export function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(false);

  async function handleSubmit() {
    const trimmed = username.trim();
    if (!trimmed) {
      setError(true);
      setTimeout(() => setError(false), 1200);
      return;
    }
    setConnecting(true);
    await onLogin(trimmed);
    setConnecting(false);
  }

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <LCLogo size={32} />
          <span className={styles.logoText}>LC Tracker</span>
        </div>
        <p className={styles.subtitle}>
          Connect your LeetCode account to track your progress
        </p>
      </div>

      <div className={styles.form}>
        <div className={styles.inputGroup}>
          <label htmlFor="username-input" className={styles.label}>
            LeetCode Username
          </label>
          <input
            id="username-input"
            type="text"
            className={`${styles.input} ${error ? styles.inputError : ""}`}
            placeholder="e.g. john_doe"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            autoComplete="off"
            autoFocus
          />
        </div>

        <button
          className={styles.connectBtn}
          onClick={handleSubmit}
          disabled={connecting}
        >
          <span>{connecting ? "Connecting…" : "Connect Account"}</span>
          {!connecting && (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        <p className={styles.hint}>
          Your username is visible at <strong>leetcode.com/u/username</strong>
        </p>
      </div>
    </div>
  );
}
