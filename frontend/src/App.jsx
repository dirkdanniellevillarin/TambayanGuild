import { useEffect, useRef, useState } from "react";
import SignUpPage from "./pages/signup.jsx";
import LoginPage from "./pages/login.jsx";
import DashboardPage from "./pages/dashboard.jsx";
import QuestsPage from "./pages/quests.jsx";
import ProfilePage from "./pages/profile.jsx";
import LeaderboardPage from "./pages/leaderboard.jsx";
import { api } from "./services/api.js";

const navigation = [
  ["dashboard", "Dashboard"],
  ["quests", "Quests"],
  ["profile", "Profile"],
  ["leaderboard", "Leaderboard"],
];

export default function App() {
  const [page, setPage] = useState("signup");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const authenticated = useRef(false);

  useEffect(() => {
    authenticated.current = Boolean(user);
  }, [user]);

  // Send the user back to the login page when the server returns 401
  useEffect(() => {
    function handleUnauthorized() {
      if (!authenticated.current) return;
      authenticated.current = false;
      setUser(null);
      setPage("login");
    }
    window.addEventListener("app:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("app:unauthorized", handleUnauthorized);
  }, []);

  // Restore the logged-in user from the server session on page load
  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    api("/api/session", { signal: controller.signal })
      .then((sessionUser) => {
        if (live) setUser(sessionUser);
      })
      .catch(() => {})
      .finally(() => {
        if (live) setCheckingSession(false);
      });
    return () => {
      live = false;
      controller.abort();
    };
  }, []);

  function handleLogout() {
    authenticated.current = false;
    setUser(null);
    setPage("login");
    setActivePage("dashboard");
    api("/api/auth/logout", { method: "POST" }).catch(() => {});
  }

  function navigate(next) {
    setActivePage(next);
  }

  function updateUser(updated) {
    setUser((current) => ({ ...current, ...updated }));
  }

  if (checkingSession)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f5fc] text-sm text-[#77749a]">
        Loading your account…
      </div>
    );

  // Logged-in app
  if (user) {
    let appPage;
    switch (activePage) {
      case "quests":
        appPage = <QuestsPage />;
        break;
      case "profile":
        appPage = <ProfilePage user={user} onUserUpdate={updateUser} />;
        break;
      case "leaderboard":
        appPage = <LeaderboardPage user={user} />;
        break;
      default:
        appPage = <DashboardPage user={user} onNavigate={navigate} />;
    }

    return (
      <div className="min-h-screen bg-[#f6f5fc] p-3 text-[#211e3d] sm:p-5">
        <div className="mx-auto max-w-[1100px]">
          <div className="mb-4 flex items-center justify-between text-[11px]">
            <span>Logged in as {user.username}</span>
            <button onClick={handleLogout} className="text-rose-500">
              Log out
            </button>
          </div>
          <nav className="mb-4 flex flex-wrap gap-2 text-[11px]">
            {navigation.map(([key, label]) => (
              <button
                key={key}
                onClick={() => navigate(key)}
                className={`rounded-full px-3 py-1.5 font-semibold ${activePage === key ? "bg-[#5b4bdb] text-white" : "bg-white text-[#4a476b]"}`}
              >
                {label}
              </button>
            ))}
          </nav>
          {appPage}
        </div>
      </div>
    );
  }

  return page === "signup" ? (
    <SignUpPage onSwitchToLogin={() => setPage("login")} />
  ) : (
    <LoginPage onSwitchToSignUp={() => setPage("signup")} onLogin={setUser} />
  );
}