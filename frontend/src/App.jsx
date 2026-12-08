import { useEffect, useState } from "react";
import SignUpPage from "./pages/signup.jsx";
import LoginPage from "./pages/login.jsx";
import DashboardPage from "./pages/dashboard.jsx";
import GuildsPage from "./pages/guilds.jsx";
import DecksPage from "./pages/decks.jsx";
import DeckEditorPage from "./pages/edit-deck.jsx";
import QuizPage from "./pages/quiz.jsx";
import QuestsPage from "./pages/quests.jsx";
import LeaderboardPage from "./pages/leaderboard.jsx";
import ProfilePage from "./pages/profile.jsx";
import RewardsPage from "./pages/rewards.jsx";
import ChatSide from "./pages/chat-side.jsx";
import { api, clearOfflineData, getOfflineUser, setOfflineUser } from "./services/api.js";
import Sidebar from "./components/Sidebar.jsx";
import PrimaryButton from "./components/PrimaryButton.jsx";

const navigation = [
  ["dashboard", "Dashboard"],
  ["guilds", "Guilds"],
  ["decks", "Decks"],
  ["quiz", "Quizzes"],
  ["quests", "Quests"],
  ["leaderboard", "Leaderboard"],
  ["rewards", "Rewards"],
  ["profile", "Profile"],
];

function normalizeUser(userData) {
  if (!userData) return null;
  return {
    ...userData,
    username: userData.username || userData.displayName || "Student",
    xp: userData.xp || 0,
    coins: userData.coins || 0,
  };
}

export default function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const [editingDeck, setEditingDeck] = useState(null);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("tambayan-theme") === "dark",
  );

  useEffect(() => {
    localStorage.setItem("tambayan-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    function checkLoginSession() {
      clearOfflineData();
      if (!user) return;
      setUser(null);
      setPage("login");
      setEditingDeck(null);
    }
    window.addEventListener("app:unauthorized", checkLoginSession);
    return () =>
      window.removeEventListener("app:unauthorized", checkLoginSession);
  }, [user]);

  useEffect(() => {
    let isMounted = true;
    const sessionRequest = new AbortController();
    api("/api/session", { signal: sessionRequest.signal })
      .then((sessionUser) => {
        if (isMounted) {
          setOfflineUser(sessionUser);
          setUser(sessionUser ? normalizeUser(sessionUser) : null);
        }
      })
      .catch(() => {
        const savedUser = getOfflineUser();
        if (isMounted && savedUser) {
          setOfflineUser(savedUser);
          setUser(normalizeUser(savedUser));
        }
      })
      .finally(() => {
        if (isMounted) setCheckingSession(false);
      });
    return () => {
      isMounted = false;
      sessionRequest.abort();
    };
  }, []);

  async function finishLogin(loginUser) {
    let currentUser;
    try {
      currentUser = (await api("/api/session")) || loginUser;
    } catch {
      currentUser = loginUser;
    }
    setUser(normalizeUser(currentUser));
    setOfflineUser(currentUser);
    setActivePage("dashboard");
    setEditingDeck(null);
    setPage("login");
  }

  function logout() {
    clearOfflineData();
    setUser(null);
    setPage("login");
    setEditingDeck(null);
    api("/api/auth/logout", { method: "POST" }).catch(() => {});
  }

  function changePage(nextPage) {
    setEditingDeck(null);
    setActivePage(nextPage);
  }
  function updateUserInfo(updated) {
    setUser((current) => {
      const nextUser = { ...current, ...updated };
      setOfflineUser(nextUser);
      return nextUser;
    });
  }

  let appPage;
  if (editingDeck)
    appPage = (
      <DeckEditorPage deck={editingDeck} onBack={() => setEditingDeck(null)} />
    );
  else
    switch (activePage) {
      case "guilds":
        appPage = <GuildsPage user={user} />;
        break;
      case "decks":
        appPage = (
          <DecksPage
            user={user}
            onEditDeck={setEditingDeck}
            onStartQuiz={() => changePage("quiz")}
          />
        );
        break;
      case "quiz":
        appPage = <QuizPage user={user} onUserUpdate={updateUserInfo} />;
        break;
      case "quests":
        appPage = <QuestsPage user={user} />;
        break;
      case "leaderboard":
        appPage = <LeaderboardPage user={user} />;
        break;
      case "rewards":
        appPage = <RewardsPage user={user} onUserUpdate={updateUserInfo} />;
        break;
      case "profile":
        appPage = <ProfilePage user={user} onUserUpdate={updateUserInfo} />;
        break;
      default:
        appPage = (
          <DashboardPage
            user={user}
            onNavigate={changePage}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((current) => !current)}
          />
        );
    }

  if (checkingSession)
    return (
      <div className="grid min-h-screen place-items-center bg-page text-sm text-muted">
        Loading your account…
      </div>
    );
  if (user)
    return (
      <div
        className={
          darkMode
            ? "dark min-h-screen bg-night text-night-text"
            : "min-h-screen bg-page text-ink"
        }
      >
      <div className="mx-auto grid min-h-screen max-w-[1680px] gap-5 p-4 sm:p-6 xl:grid-cols-[220px_minmax(0,1fr)_320px]">
          <Sidebar
            user={user}
            navigation={navigation}
            activePage={activePage}
            editingDeck={editingDeck}
            onNavigate={changePage}
            onLogout={logout}
          />
          <main className="mx-auto min-w-0 w-full max-w-[1120px] px-1 py-4 sm:px-3 sm:py-6">
            <div className="motion-safe:animate-fade-up">{appPage}</div>
          </main>
          <ChatSide user={user} />
        </div>
        <div className="fixed bottom-3 right-3 z-10 lg:hidden">
          <PrimaryButton
            onClick={logout}
            className="rounded-full bg-white px-3 py-2 text-xs text-rose-500 shadow hover:bg-rose-50"
          >
            Log out
          </PrimaryButton>
        </div>
      </div>
    );

  return page === "signup" ? (
    <div className={darkMode ? "dark" : ""}>
      <SignUpPage onSwitchToLogin={() => setPage("login")} />
    </div>
  ) : (
    <div className={darkMode ? "dark" : ""}>
      <LoginPage
        onSwitchToSignUp={() => setPage("signup")}
        onLogin={finishLogin}
      />
    </div>
  );
}
