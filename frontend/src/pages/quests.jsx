import { useEffect, useState } from "react";
import { api, apiPost, saveOfflineResponse } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Meter from "../components/Meter.jsx";
import goalIcon from "../assets/goal.png";
import doneIcon from "../assets/done.png";
import useAutoRefresh from "../hooks/useAutoRefresh.js";

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function readNumber(key) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function readPomodoro(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved?.mode && saved.secondsLeft > 0) return saved;
  } catch {
    // Start a fresh focus session if saved timer data is unavailable.
  }
  return { mode: "focus", secondsLeft: FOCUS_SECONDS, rounds: 0 };
}

function readStudyQueue(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && typeof saved === "object") {
      return {
        queuedMinutes: Number(saved.queuedMinutes) || 0,
        inFlight: saved.inFlight || null,
      };
    }
  } catch {
    // A missing queue starts at zero.
  }
  return { queuedMinutes: readNumber(key), inFlight: null };
}

function queueSize(queue) {
  return queue.queuedMinutes + (queue.inFlight?.minutes || 0);
}

function createSyncId() {
  return globalThis.crypto?.randomUUID?.() || `study-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function QuestsPage({ user }) {
  const userId = user?.id || "guest";
  const queueKey = `tambayan-study-minutes-${userId}`;
  const partialKey = `tambayan-study-seconds-${userId}`;
  const timerKey = `tambayan-pomodoro-${userId}`;
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoro, setPomodoro] = useState(() => readPomodoro(timerKey));
  const [studySeconds, setStudySeconds] = useState(() => readNumber(partialKey) % 60);
  const [pendingMinutes, setPendingMinutes] = useState(() => queueSize(readStudyQueue(queueKey)));
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useAutoRefresh(() => api("/api/session/quests").then((rows) => setQuests(rows || [])).catch(() => {}), 10000);

  useEffect(() => {
    let active = true;
    api("/api/session/quests")
      .then((rows) => {
        if (active) setQuests(rows || []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(timerKey, JSON.stringify(pomodoro));
      localStorage.setItem(partialKey, String(studySeconds));
    } catch {
      // The timer can still run when browser storage is disabled.
    }
  }, [timerKey, partialKey, pomodoro, studySeconds]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      if (pomodoro.mode === "focus") {
        setStudySeconds((seconds) => seconds + 1);
      }
      setPomodoro((current) => {
        if (current.secondsLeft > 1) {
          return { ...current, secondsLeft: current.secondsLeft - 1 };
        }
        if (current.mode === "focus") {
          return {
            mode: "break",
            secondsLeft: BREAK_SECONDS,
            rounds: current.rounds + 1,
          };
        }
        return { ...current, mode: "focus", secondsLeft: FOCUS_SECONDS };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, pomodoro.mode]);

  function saveLocalQuestProgress() {
    setQuests((current) => {
      const updated = current.map((row) => {
        const isStudyQuest = row.quest?.name?.toLowerCase().includes("study");
        if (!isStudyQuest || row.completed) return row;
        const progress = Math.min(row.quest.targetCount, row.progress + 1);
        return { ...row, progress, completed: progress >= row.quest.targetCount };
      });
      saveOfflineResponse("/api/session/quests", updated);
      return updated;
    });
  }

  async function syncPendingMinutes() {
    if (!navigator.onLine) return;
    const lockKey = `tambayan-study-syncing-${userId}`;
    const existingLock = Number(localStorage.getItem(lockKey)) || 0;
    if (Date.now() - existingLock < 15000) return;
    localStorage.setItem(lockKey, String(Date.now()));
    try {
      let queue = readStudyQueue(queueKey);
      while (queue.inFlight || queue.queuedMinutes > 0) {
        if (!queue.inFlight) {
          const batch = Math.min(queue.queuedMinutes, 60);
          queue = {
            queuedMinutes: queue.queuedMinutes - batch,
            inFlight: { syncId: createSyncId(), minutes: batch },
          };
          localStorage.setItem(queueKey, JSON.stringify(queue));
          setPendingMinutes(queueSize(queue));
        }
        try {
          const currentBatch = queue.inFlight;
          const rows = await apiPost("/api/session/study-minutes", {
            minutes: currentBatch.minutes,
            syncId: currentBatch.syncId,
          });
          queue = readStudyQueue(queueKey);
          if (queue.inFlight?.syncId === currentBatch.syncId) {
            queue = { ...queue, inFlight: null };
            localStorage.setItem(queueKey, JSON.stringify(queue));
          }
          setPendingMinutes(queueSize(queue));
          setQuests(rows || []);
          saveOfflineResponse("/api/session/quests", rows || []);
          setError("");
        } catch {
          setError("Your study minutes are saved on this device and will sync when you reconnect.");
          break;
        }
      }
    } finally {
      localStorage.removeItem(lockKey);
    }
  }

  useEffect(() => {
    function updateConnection() {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) {
        api("/api/session/quests")
          .then((rows) => setQuests(rows || []))
          .catch(() => {});
      }
    }
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, [queueKey]);

  useEffect(() => {
    if (!isOnline || pendingMinutes === 0) return;
    syncPendingMinutes();
  }, [isOnline, pendingMinutes]);

  useEffect(() => {
    if (studySeconds < 60) return;
    const saveTimer = window.setTimeout(() => {
      const queue = readStudyQueue(queueKey);
      const nextQueue = { ...queue, queuedMinutes: queue.queuedMinutes + 1 };
      try {
        localStorage.setItem(queueKey, JSON.stringify(nextQueue));
      } catch {
        setError("Browser storage is full. Keep this page open to save your study time.");
      }
      setPendingMinutes(queueSize(nextQueue));
      setStudySeconds((seconds) => seconds - 60);
      saveLocalQuestProgress();
    }, 0);
    return () => window.clearTimeout(saveTimer);
  }, [studySeconds, queueKey]);

  function toggleTimer() {
    setIsRunning((running) => !running);
  }

  function resetTimer() {
    setIsRunning(false);
    setPomodoro((current) => ({
      ...current,
      mode: "focus",
      secondsLeft: FOCUS_SECONDS,
    }));
  }

  const timerLabel = `${Math.floor(pomodoro.secondsLeft / 60)}:${String(pomodoro.secondsLeft % 60).padStart(2, "0")}`;
  const studyTimeLabel = `${Math.floor(studySeconds / 60)}:${String(studySeconds % 60).padStart(2, "0")}`;
  const modeLabel = pomodoro.mode === "focus" ? "Focus · 25 minutes" : "Short break · 5 minutes";

  return (
    <>
      <PageHeading
        eyebrow="SMALL STEPS, STEADY XP"
        title="Daily quests"
        subtitle="Complete activities to earn XP and keep your streak going."
      />
      <ErrorBanner error={error} />
      {!isOnline && (
        <p className="mb-3 rounded-lg border border-line bg-panel-soft px-3 py-2 text-xs text-muted dark:border-night-line dark:bg-night-raised">
          Offline mode: saved study decks stay available, and study minutes will sync when you reconnect.
        </p>
      )}
      {loading ? (
        <Loading label="Loading your quests…" />
      ) : (
        <>
          <Panel className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-accent">
                  Pomodoro study timer
                </p>
                <h2 className="mb-1 mt-0 text-base font-semibold">{modeLabel}</h2>
                <p className="m-0 text-xs text-muted">
                  {pendingMinutes > 0
                    ? `${pendingMinutes} study minute${pendingMinutes === 1 ? "" : "s"} waiting to sync · `
                    : ""}
                  Focus time counts toward today’s ten-minute study quest.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="min-w-16 font-mono text-2xl font-semibold tabular-nums" aria-live="off">
                  {timerLabel}
                </span>
                <button
                  type="button"
                  onClick={toggleTimer}
                  className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {isRunning ? "Pause" : pomodoro.mode === "focus" ? "Start focus" : "Start break"}
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:border-night-line dark:text-night-text"
                >
                  Reset
                </button>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Meter
                value={pomodoro.mode === "focus" ? FOCUS_SECONDS - pomodoro.secondsLeft : BREAK_SECONDS - pomodoro.secondsLeft}
                max={pomodoro.mode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS}
                tone={pomodoro.mode === "focus" ? "bg-accent" : "bg-success"}
              />
              <span className="shrink-0 text-xs text-muted">
                {pomodoro.rounds} focus {pomodoro.rounds === 1 ? "round" : "rounds"}
              </span>
            </div>
            <p className="mb-0 mt-2 text-xs text-muted">
              Focus time today: {studyTimeLabel}
            </p>
          </Panel>
          <div className="grid gap-3 md:grid-cols-2">
            {quests.map(({ quest, progress, completed }) => (
              <Panel key={quest.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <img
                      src={completed ? doneIcon : goalIcon}
                      alt={completed ? "Quest completed" : "Quest goal"}
                      className="size-8 shrink-0 object-contain"
                    />
                    <div>
                    <h3 className="m-0 text-sm font-semibold">{quest.name}</h3>
                    <p className="mb-3 mt-1 text-xs text-muted">{quest.description}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${completed ? "bg-emerald-50 text-emerald-700" : "bg-accent-soft text-accent"}`}
                  >
                    {completed ? "Done" : `+${quest.rewardXp} XP`}
                  </span>
                </div>
                <Meter value={progress} max={quest.targetCount} />
                <p className="mb-0 mt-2 text-xs text-muted">
                  {progress} / {quest.targetCount}
                  {quest.rewardCoins ? ` · +${quest.rewardCoins} coins` : ""}
                </p>
              </Panel>
            ))}
            {!quests.length && (
              <Panel className="text-xs text-muted">No quests are available right now.</Panel>
            )}
          </div>
        </>
      )}
    </>
  );
}
