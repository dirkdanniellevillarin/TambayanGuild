import { useState } from "react";
import Sidebar from "./sidebar.jsx";
import DashboardPage from "./dashboard.jsx";
import GuildsPage from "./guilds.jsx";
import DecksPage from "./decks.jsx";
import QuizPage from "./quiz.jsx";
import LeaderboardPage from "./leaderboard.jsx";
import QuestsPage from "./quests.jsx";
import ProfilePage from "./profile.jsx";
import DeckEditorPage from "./edit-deck.jsx";
import SideChat from "./chat-side.jsx";

const pageTitles = {
  dashboard: "Dashboard",
  guilds: "Guilds",
  decks: "Decks",
  quiz: "Quiz",
  leaderboard: "Leaderboard",
  quests: "Quests",
  profile: "Profile",
  editDeck: "Edit deck cards",
};

export default function StaticPages({ user = {}, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [activeDeck, setActiveDeck] = useState("Data Structures Midterm");
  const go = (nextPage, deckName) => {
    if (deckName) setActiveDeck(deckName);
    setPage(nextPage);
  };
  const pageProps = { onNavigate: go, user, onLogout, deckName: activeDeck };

  return (
    <div className="min-h-screen bg-[#f6f5ff] font-sans text-[#1e1b3a] lg:flex">
      {page !== "quiz" && (
        <Sidebar
          active={page}
          user={user}
          onNavigate={go}
          onLogout={onLogout}
        />
      )}
      <main
        className={`min-w-0 flex-1 ${page === "quiz" ? "min-h-screen" : "px-5 py-7 sm:px-8 lg:px-12"}`}
      >
        {page !== "quiz" && page !== "editDeck" && (
          <header className="mb-7 flex items-start justify-between gap-4">
            <div>
              <h1 className="m-0 text-[27px] font-bold leading-tight tracking-[-.6px] text-[#211e3d]">
                {pageTitles[page]}
              </h1>
              <p className="mb-0 mt-1 text-[13px] text-[#77749a]">
                {page === "dashboard"
                  ? "Ready to study with your guild?"
                  : headerSubtitle(page)}
              </p>
            </div>
            {page === "dashboard" && (
              <div className="mt-1 rounded-full bg-[#fff3d5] px-3 py-2 text-[11px] font-semibold text-[#b77700]">
                🔥 12-day streak
              </div>
            )}
          </header>
        )}
        {page === "dashboard" && <DashboardPage {...pageProps} />}
        {page === "guilds" && <GuildsPage {...pageProps} />}
        {page === "decks" && <DecksPage {...pageProps} />}
        {page === "quiz" && <QuizPage {...pageProps} />}
        {page === "leaderboard" && <LeaderboardPage {...pageProps} />}
        {page === "quests" && <QuestsPage {...pageProps} />}
        {page === "profile" && <ProfilePage {...pageProps} />}
        {page === "editDeck" && <DeckEditorPage {...pageProps} />}
      </main>
      <SideChat />
    </div>
  );
}

function headerSubtitle(page) {
  return {
    guilds: "Study groups you lead or belong to",
    decks: "Shared flashcards your guild builds together",
    leaderboard: "Week of Nov 10 · resets Sunday",
    quests: "Complete quests to earn XP and keep your streak",
    profile: "Manage your account and showcase your badges",
  }[page];
}
