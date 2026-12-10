import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Avatar from "../components/Avatar.jsx";
import useAutoRefresh from "../hooks/useAutoRefresh.js";

export default function LeaderboardPage({ user }) {
  const [guilds, setGuilds] = useState([]);
  const [guildId, setGuildId] = useState("");
  const [guildsLoaded, setGuildsLoaded] = useState(false);
  const [scope, setScope] = useState("Global");
  const [period, setPeriod] = useState("weekly");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function refreshRows() {
    if (scope === "Guild" && !guildId) return;
    const path = scope === "Global"
      ? `/api/leaderboards/global?period=${period}`
      : `/api/leaderboards/guilds/${guildId}?period=${period}`;
    try {
      setRows((await api(path)) || []);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  useAutoRefresh(refreshRows, 10000);
  useEffect(() => {
    api("/api/guilds")
      .then((result) => {
        setGuilds(result || []);
        if (result?.length) setGuildId(String(result[0].id));
      })
      .catch((e) => setError(e.message))
      .finally(() => setGuildsLoaded(true));
  }, []);
  useEffect(() => {
    if (scope === "Guild" && !guildsLoaded) return;
    let live = true;
    setLoading(true);
    setError("");
    if (scope === "Guild" && !guildId) {
      setRows([]);
      setLoading(false);
      return () => {
        live = false;
      };
    }
    const path =
      scope === "Global"
        ? `/api/leaderboards/global?period=${period}`
        : `/api/leaderboards/guilds/${guildId}?period=${period}`;
    api(path)
      .then((result) => {
        if (live) setRows(result || []);
      })
      .catch((e) => {
        if (live) setError(e.message);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [scope, guildId, guildsLoaded, period]);
  const sorted = [...rows].sort((a, b) => b.xp - a.xp);
  const topThree = sorted.slice(0, 3);
  return (
    <>
      <PageHeading
        eyebrow="FRIENDLY COMPETITION"
        title="Leaderboard"
        subtitle="Compare weekly or all-time XP across your class and guilds."
      />
      <ErrorBanner error={error} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <div className="flex rounded-[10px] bg-accent-soft p-1">
            {[["Guild", "Guild"], ["Global", "Class-wide"]].map(([value, label]) => (
            <button
                key={value}
                type="button"
                onClick={() => setScope(value)}
                className={`rounded-[8px] px-4 py-1.5 text-xs ${scope === value ? "bg-white font-semibold text-accent shadow-sm dark:bg-night-raised dark:text-night-text" : "font-medium text-slate-700 hover:text-slate-950 dark:text-night-muted dark:hover:text-night-text"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex rounded-[10px] bg-accent-soft p-1">
            {[["weekly", "This week"], ["all-time", "All time"]].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={period === value}
                onClick={() => setPeriod(value)}
                className={`rounded-[8px] px-3 py-1.5 text-xs ${period === value ? "bg-white font-semibold text-accent shadow-sm dark:bg-night-raised dark:text-night-text" : "font-medium text-slate-700 hover:text-slate-950 dark:text-night-muted dark:hover:text-night-text"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {scope === "Guild" && guilds.length > 0 && (
          <select
            value={guildId}
            onChange={(e) => setGuildId(e.target.value)}
            className="h-9 rounded-[9px] border border-line bg-panel px-3 text-xs text-ink dark:border-night-line dark:bg-night-raised dark:text-night-text"
          >
            {guilds.map((guild) => (
              <option key={guild.id} value={guild.id}>
                {guild.name}
              </option>
            ))}
          </select>
        )}
      </div>
      {loading ? (
        <Loading label="Loading rankings…" />
      ) : (
        <>
          {topThree.length > 0 && (
            <section className="mb-4 grid min-h-[185px] grid-cols-3 items-end gap-3 rounded-[18px] border border-line bg-panel px-5 pb-5 pt-4 dark:border-night-line dark:bg-night-panel sm:px-10">
              {[1, 0, 2]
                .filter((index) => topThree[index])
                .map((index) => {
                  const row = topThree[index];
                  const place = index + 1;
                  const podiumColors = {
                    1: "h-[92px] bg-[#d4af37] text-[#29251c]",
                    2: "h-16 bg-[#b9c0c8] text-[#252a30]",
                    3: "h-12 bg-[#b77955] text-[#2d211b]",
                  };
                  return (
                    <div
                      key={row.userId || row.username}
                      className="flex flex-col items-center justify-end"
                    >
                      <span className={`mb-1 text-xl font-bold ${
                        place === 1 ? "text-[#d4af37]"
                          : place === 2 ? "text-[#b9c0c8]" : "text-[#b77955]"
                      }`}>
                        {place}
                      </span>
                      <b className="text-xs text-ink dark:text-night-text">
                        {row.username}
                        {row.userId === user.id ? " (You)" : ""}
                      </b>
                      <span className="mb-2 mt-1 text-xs text-muted dark:text-night-muted">
                        {row.xp} XP
                      </span>
                      <div
                        className={`flex w-full items-center justify-center rounded-t-[12px] ${podiumColors[place]}`}
                      >
                        <span className="text-xs font-bold">
                          {place}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </section>
          )}
          <Panel className="px-5 py-2">
            {sorted.map((row, index) => (
              <div
                key={row.userId || row.username}
                className="flex min-h-12 items-center gap-3 border-b border-line last:border-0"
              >
                <span className="w-4 text-xs text-muted">
                  {index + 1}
                </span>
                <Avatar name={row.username} />
                <b className="flex-1 text-xs font-medium">
                  {row.username}
                  {row.userId === user.id ? " (You)" : ""}
                </b>
                <span className="text-xs font-semibold text-accent">
                  {row.xp} XP
                </span>
              </div>
            ))}
            {!sorted.length && (
              <p className="py-5 text-center text-xs text-muted">
                No leaderboard entries yet.
              </p>
            )}
          </Panel>
        </>
      )}
    </>
  );
}
