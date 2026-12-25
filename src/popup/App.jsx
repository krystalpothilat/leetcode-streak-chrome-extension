import { LoginScreen } from "../components/LoginScreen";
import { MainScreen } from "../components/MainScreen";
import { useTracker } from "../hooks/useTracker";

export default function App() {
  const { user, submissions, loading, syncStatus, login, logout, sync } =
    useTracker();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 120,
          color: "var(--text-dim)",
          fontSize: 12,
          fontFamily: "JetBrains Mono, monospace",
        }}
      >
        loading…
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={login} />;
  }

  return (
    <MainScreen
      user={user}
      submissions={submissions}
      syncStatus={syncStatus}
      onSync={sync}
      onLogout={logout}
    />
  );
}
