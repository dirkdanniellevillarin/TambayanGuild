import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Meter from "../components/Meter.jsx";
import brightnessIcon from "../assets/brightness-and-contrast.png";
import goalIcon from "../assets/goal.png";
import doneIcon from "../assets/done.png";
import useAutoRefresh from "../hooks/useAutoRefresh.js";

export default function DashboardPage({ user, onNavigate, darkMode, onToggleDarkMode }) {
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
        if (live) setData({ dashboard, guilds, quizzes, studied: null });

        Promise.all(
          (decks || []).map((deck) =>
            api(`/api/flashcards/getFlashcardsByDeck/${deck.id}`, {
              signal: controller.signal,
            })
              .then((cards) => cards.length)
              .catch(() => 0),
          ),
        ).then((cardCounts) => {
          if (live) {
            setData((current) =>
              current && {
                ...current,
                studied: cardCounts.reduce((sum, count) => sum + count, 0),
              },
            );
          }
        });
      } catch (loadError) {
        if (live) setError(loadError.message);
      }
    }

    load();
    return () => {
      live = false;
      controller.abort();
    };
  }, []);

  useAutoRefresh(async () => {
    try {
      const [dashboard, guilds, decks, quizzes] = await Promise.all([
        api("/api/session/dashboard"),
        api("/api/guilds"),
        api("/api/decks/getAllDecks"),
        api("/api/group-quizzes/getAllGroupQuizzes"),
      ]);
      const cardCounts = await Promise.all(
        (decks || []).map((deck) =>
          api(`/api/flashcards/getFlashcardsByDeck/${deck.id}`)
            .then((cards) => cards.length)
            .catch(() => 0),
        ),
      );
      setData({
        dashboard,
        guilds: guilds || [],
        quizzes: quizzes || [],
        studied: cardCounts.reduce((sum, count) => sum + count, 0),
      });
    } catch {
      // Keep the last successful dashboard visible during brief network errors.
    }
  }, 10000);

  if (!data && !error) return <Loading label="Loading your dashboard…" />;
  if (!data) return <ErrorBanner error={error} />;

  const { dashboard, guilds, quizzes, studied } = data;
  const level = dashboard.level ?? Math.floor((dashboard.xp || 0) / 500) + 1;
  const levelStart = (level - 1) * 500;
  const levelProgress = (dashboard.xp || 0) - levelStart;
  const stats = [
    [dashboard.currentStreak || 0, "Day streak"],
    [dashboard.bestStreak || 0, "Best streak"],
    [studied ?? "—", "Flashcards"],
    [quizzes.length, "Quizzes"],
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR STUDY SPACE"
        title={`Good to see you, ${user.username || "Student"}`}
        subtitle="Pick up where you left off and keep your study group moving."
        action={
          <button
            type="button"
            aria-pressed={darkMode}
            onClick={onToggleDarkMode}
            className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-line bg-panel px-3 py-2 text-sm font-medium text-ink-soft shadow-sm transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:border-night-line dark:bg-night-panel dark:text-night-text dark:hover:bg-night-raised"
          >
            <img src={brightnessIcon} alt="" className="size-6 object-contain" />
            <span>{darkMode ? "Light mode" : "Dark mode"}</span>
          </button>
        }
      />
      <ErrorBanner error={error} />

      <Panel className="mb-5 border-l-4 border-l-accent p-5 sm:p-6">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-accent">
                Current level
              </p>
              <h3 className="m-0 text-lg font-semibold">Level {level} · Scholar</h3>
            </div>
            <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
              {dashboard.xp || 0} total XP
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <Meter value={levelProgress} max={500} tone="bg-accent" />
            </div>
            <span className="shrink-0 text-xs tabular-nums text-muted">
              {levelProgress} / 500
            </span>
          </div>
          <p className="mb-0 mt-3 text-xs text-muted">
            {Math.max(0, 500 - levelProgress)} XP until level {level + 1}
          </p>
        </div>
      </Panel>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([value, label]) => (
          <Panel key={label} className="flex items-center justify-between gap-3 p-4">
            <span className="text-sm text-muted">{label}</span>
            <b className="text-2xl font-semibold tabular-nums">{value}</b>
          </Panel>
        ))}
      </div>

      <div className="mb-5 grid gap-4 xl:grid-cols-2">
        <Panel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-muted">Make progress</p>
              <h3 className="m-0 text-lg font-semibold">Daily quests</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("quests")}
              className="rounded-lg px-2 py-2 text-sm font-semibold text-accent hover:bg-accent-soft"
            >
              All quests <span aria-hidden="true">→</span>
            </button>
          </div>
          {dashboard.quests?.slice(0, 2).map(({ quest, progress, completed }) => (
            <div key={quest.id} className="mt-5 first:mt-0">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm text-ink-soft">
                  <img
                    src={completed ? doneIcon : goalIcon}
                    alt={completed ? "Quest completed" : "Quest goal"}
                    className="size-6 shrink-0 object-contain"
                  />
                  {quest.name}
                </span>
                <span className="shrink-0 text-xs font-semibold text-muted">
                  {completed ? "Complete" : `+${quest.rewardXp} XP`}
                </span>
              </div>
              <Meter
                value={progress}
                max={quest.targetCount}
                tone={completed ? "bg-success" : "bg-accent"}
              />
              <p className="mb-0 mt-2 text-xs text-muted">
                {progress} of {quest.targetCount} steps
              </p>
            </div>
          ))}
          {!dashboard.quests?.length && (
            <p className="mb-0 text-sm text-muted">No quests are available today.</p>
          )}
        </Panel>

        <Panel>
          <div className="mb-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-muted">Study together</p>
            <h3 className="m-0 text-lg font-semibold">Your guilds</h3>
          </div>
          {guilds.slice(0, 2).map((guild) => (
            <button
              key={guild.id}
              type="button"
              onClick={() => onNavigate("guilds")}
              className="mt-2 flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-panel-soft p-4 text-left transition-colors hover:border-accent/40 hover:bg-accent-soft dark:border-night-line dark:bg-night-raised"
            >
              <span className="min-w-0">
                <b className="block truncate text-sm">{guild.name}</b>
                <span className="mt-1 block truncate text-xs text-muted dark:text-night-muted">
                  {guild.description || "A place to learn together"}
                </span>
                <span className="mt-2 block text-xs font-medium text-accent">
                  {guild.currentStreak || 0} day guild streak · best {guild.bestStreak || 0}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-accent">Open →</span>
            </button>
          ))}
          {!guilds.length && (
            <p className="mb-0 text-sm text-muted">Join or create a guild to study with others.</p>
          )}
        </Panel>
      </div>

      <Panel>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-muted">Your milestones</p>
            <h3 className="m-0 text-lg font-semibold">Badges</h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            className="rounded-lg px-2 py-2 text-sm font-semibold text-accent hover:bg-accent-soft"
          >
            View profile <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-4">
          {dashboard.badges?.map((badge) => (
            <div
              key={badge.id}
              title={badge.description}
              className="flex min-w-24 items-center gap-2 rounded-xl border border-line bg-panel-soft px-3 py-2 dark:border-night-line dark:bg-night-raised"
            >
              <span className="grid size-8 place-items-center rounded-full bg-warning-soft text-sm font-semibold text-warning">
                {badge.name?.slice(0, 1) || "B"}
              </span>
              <span className="max-w-32 truncate text-xs font-medium">{badge.name}</span>
            </div>
          ))}
          {!dashboard.badges?.length && (
            <p className="mb-0 text-sm text-muted">Complete study activities to earn your first badge.</p>
          )}
        </div>
      </Panel>
    </>
  );
}
