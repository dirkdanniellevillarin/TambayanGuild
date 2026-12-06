import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Meter from "../components/Meter.jsx";
import emoji from "../assets/emoji.js";

export default function DashboardPage({ user, onNavigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    async function load() {
      setError("");
      try {
        const [dashboard, guilds, decks, quizzes] = await Promise.all([
          api("/api/session/dashboard", { signal: controller.signal }),
          api("/api/guilds", { signal: controller.signal }),
          api("/api/decks/getAllDecks", { signal: controller.signal }),
          api("/api/group-quizzes/getAllGroupQuizzes", {
            signal: controller.signal,
          }),
        ]);
        if (live) setData({ dashboard, guilds, decks, quizzes, studied: null });
        Promise.all(
          (decks || []).map((deck) =>
            api(`/api/flashcards/getFlashcardsByDeck/${deck.id}`, {
              signal: controller.signal,
            })
              .then((cards) => cards.length)
              .catch(() => 0),
          ),
        ).then((cardCounts) => {
          if (live)
            setData(
              (current) =>
                current && {
                  ...current,
                  studied: cardCounts.reduce((sum, count) => sum + count, 0),
                },
            );
        });
      } catch (e) {
        if (live) setError(e.message);
      }
    }
    load();
    return () => {
      live = false;
      controller.abort();
    };
  }, []);

  if (!data && !error) return <Loading label="Loading your dashboard…" />;
  if (!data) return <ErrorBanner error={error} />;
  const { dashboard, guilds, quizzes, studied } = data;
  const level = dashboard.level ?? Math.floor((dashboard.xp || 0) / 500) + 1;
  const levelStart = (level - 1) * 500;
  const levelProgress = (dashboard.xp || 0) - levelStart;
  return (
    <div>
      <ErrorBanner error={error} />
      <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(0,2.33fr)_minmax(280px,1fr)]">
        <Panel className="border-0 bg-[#5b4bdb] px-6 py-5 text-white">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="m-0 text-[17px] font-semibold">
              Level {level} · Scholar
            </h2>
            <span className="text-[10px]">{levelProgress} / 500 XP</span>
          </div>
          <Meter value={levelProgress} max={500} tone="bg-[#ffcc43]" />
          <p className="mb-0 mt-3 text-[10px] text-violet-100">
            {Math.max(0, 500 - levelProgress)} XP to Level {level + 1}
          </p>
        </Panel>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            [studied, "Flashcards"],
            [quizzes.length, "Quizzes"],
            [dashboard.badges?.length || 0, "Badges"],
          ].map(([value, label]) => (
            <div
              key={label}
              className="flex min-h-[84px] flex-col justify-center rounded-[16px] bg-white px-2 text-center text-[#25243a] dark:bg-[#302d43] dark:text-[#f4f3fa]"
            >
              <b className="text-[22px] leading-tight">{value}</b>
              <span className="mt-1 text-[9px] text-[#797697] dark:text-[#c4c1d4]">{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mb-5 grid gap-3 lg:grid-cols-2">
        <Panel>
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[12px] font-bold">🎯 Daily quests</h3>
            <button
              onClick={() => onNavigate("quests")}
              className="text-[10px] font-semibold text-[#5b4bdb]"
            >
              See all →
            </button>
          </div>
          {dashboard.quests
            ?.slice(0, 2)
            .map(({ quest, progress, completed }) => (
              <div key={quest.id} className="mt-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#5d597e] dark:text-[#c4c1d4]">
                    {quest.name} · {progress}/{quest.targetCount}
                  </span>
                  <span className="text-[10px] font-bold text-[#eaa100]">
                    +{quest.rewardXp} XP
                  </span>
                </div>
                <Meter
                  value={progress}
                  max={quest.targetCount}
                  tone={completed ? "bg-[#25b77b]" : "bg-[#25b77b]"}
                />
              </div>
            ))}
          {!dashboard.quests?.length && (
            <p className="mb-0 mt-3 text-[10px] text-[#77749a]">
              No quests are available today.
            </p>
          )}
        </Panel>
        <Panel className="bg-[#ebe8ff] dark:bg-[#242236]">
          <h3 className="m-0 text-[12px] font-bold">Your guilds</h3>
          {guilds.slice(0, 2).map((guild) => (
            <button
              key={guild.id}
              onClick={() => onNavigate("guilds")}
              className="mt-3 flex w-full items-center justify-between rounded-xl bg-white/70 px-3 py-2 text-left dark:bg-[#302d43] dark:text-[#f4f3fa]"
            >
              <span>
                <b className="block text-[11px]">{guild.name}</b>
                <span className="text-[9px] text-[#77749a] dark:text-[#c4c1d4]">
                  {guild.description || "Study together"}
                </span>
              </span>
              <span className="text-[10px] text-[#5b4bdb]">Open →</span>
            </button>
          ))}
          {!guilds.length && (
            <p className="mb-0 mt-3 text-[10px] text-[#77749a]">
              Join or create a guild to study with others.
            </p>
          )}
        </Panel>
      </div>
      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="m-0 text-[12px] font-bold">Your badges</h3>
          <button
            onClick={() => onNavigate("profile")}
            className="text-[10px] font-medium text-[#5b4bdb]"
          >
            View profile →
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          {dashboard.badges?.map((badge) => (
            <div
              key={badge.id}
              title={badge.description}
              className="flex w-14 flex-col items-center gap-1"
            >
              <span className="grid size-10 place-items-center rounded-full bg-[#fff4d8] text-lg dark:bg-[#302d43]">
                {badge.code?.includes("STREAK")
                  ? emoji.fire
                  : badge.code?.includes("XP")
                    ? emoji.quiz
                    : emoji.medal}
              </span>
              <span className="text-center text-[8px] text-[#5c587c] dark:text-[#c4c1d4]">
                {badge.name}
              </span>
            </div>
          ))}
          {!dashboard.badges?.length && (
            <p className="mb-0 text-[10px] text-[#77749a]">
              Complete study activities to earn badges.
            </p>
          )}
        </div>
      </Panel>
    </div>
  );
}
