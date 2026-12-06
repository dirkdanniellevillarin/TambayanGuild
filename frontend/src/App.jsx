import { useEffect, useRef, useState } from "react";
import SignUpPage from "./pages/signup.jsx";
import LoginPage from "./pages/login.jsx";
import DashboardPage from "./pages/dashboard.jsx";
<<<<<<< HEAD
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

=======
import GuildsPage from "./pages/guilds.jsx";
import DecksPage from "./pages/decks.jsx";
import DeckEditorPage from "./pages/edit-deck.jsx";
import QuizPage from "./pages/quiz.jsx";
import QuestsPage from "./pages/quests.jsx";
import LeaderboardPage from "./pages/leaderboard.jsx";
import ProfilePage from "./pages/profile.jsx";
import RewardsPage from "./pages/rewards.jsx";
import ChatSide from "./pages/chat-side.jsx";
import { api } from "./services/api.js";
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
  const isLoggedIn = useRef(false);

  useEffect(() => {
    localStorage.setItem("tambayan-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    isLoggedIn.current = Boolean(user);
  }, [user]);

  useEffect(() => {
    function checkLoginSession() {
      if (!isLoggedIn.current) return;
      isLoggedIn.current = false;
      setUser(null);
      setPage("login");
      setEditingDeck(null);
    }
    window.addEventListener("app:unauthorized", checkLoginSession);
    return () =>
      window.removeEventListener("app:unauthorized", checkLoginSession);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const sessionRequest = new AbortController();
    api("/api/session", { signal: sessionRequest.signal })
      .then((sessionUser) => {
        if (isMounted) setUser(sessionUser ? normalizeUser(sessionUser) : null);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setCheckingSession(false);
      });
    return () => {
      isMounted = false;
      sessionRequest.abort();
    };
  }, []);

  function finishLogin(loginUser) {
    setUser(normalizeUser(loginUser));
    setActivePage("dashboard");
    setEditingDeck(null);
    setPage("login");
  }

  function logout() {
    isLoggedIn.current = false;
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
    setUser((current) => ({ ...current, ...updated }));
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
        appPage = <QuizPage user={user} />;
        break;
      case "quests":
        appPage = <QuestsPage />;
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
        appPage = <DashboardPage user={user} onNavigate={changePage} />;
    }

>>>>>>> 4745a0b (style(frontend): update app layout and Tailwind styles)
  if (checkingSession)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f5fc] text-sm text-[#77749a]">
        Loading your account…
      </div>
    );
<<<<<<< HEAD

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
=======
  if (user)
    return (
      <div
        className={
          darkMode
            ? "dark min-h-screen bg-[#171525] text-[#f4f1ff]"
            : "min-h-screen bg-[#f6f5fc] text-[#211e3d]"
        }
      >
        <div className="mx-auto grid min-h-screen max-w-[1600px] gap-4 p-3 sm:p-5 lg:grid-cols-[190px_minmax(0,1fr)_300px]">
          <Sidebar
            user={user}
            navigation={navigation}
            activePage={activePage}
            editingDeck={editingDeck}
            onNavigate={changePage}
            onLogout={logout}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
          />
          <main className="mx-auto min-w-0 w-full max-w-[1120px] rounded-[18px] bg-[#f7f7fa] p-4 sm:p-6 dark:bg-[#171525]">
            <div className="motion-safe:animate-fade-up">{appPage}</div>
          </main>
          <ChatSide user={user} />
        </div>
        <div className="fixed bottom-3 right-3 z-10 lg:hidden">
          <PrimaryButton
            onClick={logout}
            className="rounded-full bg-white px-3 py-2 text-[9px] text-rose-500 shadow hover:bg-rose-50"
          >
            Log out
          </PrimaryButton>
        </div>
      </div>
    );
>>>>>>> 4745a0b (style(frontend): update app layout and Tailwind styles)

  return page === "signup" ? (
    <div className={darkMode ? "dark" : ""}>
      <SignUpPage onSwitchToLogin={() => setPage("login")} />
    </div>
  ) : (
<<<<<<< HEAD
    <LoginPage onSwitchToSignUp={() => setPage("signup")} onLogin={setUser} />
=======
    <div className={darkMode ? "dark" : ""}>
      <LoginPage
        onSwitchToSignUp={() => setPage("signup")}
        onLogin={finishLogin}
      />
    </div>
>>>>>>> 4745a0b (style(frontend): update app layout and Tailwind styles)
  );
}