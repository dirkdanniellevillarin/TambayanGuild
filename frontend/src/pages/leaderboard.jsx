import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Avatar from "../components/Avatar.jsx";

export default function LeaderboardPage({ user }) {
  const [guilds, setGuilds] = useState([]);
  const [guildId, setGuildId] = useState("");
  const [guildsLoaded, setGuildsLoaded] = useState(false);
  const [scope, setScope] = useState("Global");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
        ? "/api/leaderboards/global"
        : `/api/leaderboards/guilds/${guildId}`;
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
  }, [scope, guildId, guildsLoaded]);
  const sorted = [...rows].sort((a, b) => b.xp - a.xp);
  const topThree = sorted.slice(0, 3);
  return (
    <>
      <PageHeading
        eyebrow="FRIENDLY COMPETITION"
        title="Leaderboard"
        subtitle="Live rankings from your guilds and the whole community."
      />
      <ErrorBanner error={error} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-[10px] bg-[#eae7fb] p-1">
          {["Guild", "Global"].map((item) => (
            <button
              key={item}
              onClick={() => setScope(item)}
              className={`rounded-[8px] px-4 py-1.5 text-[9px] ${scope === item ? "bg-white font-semibold text-[#5b4bdb] shadow-sm" : "text-[#77749a]"}`}
            >
              {item}
            </button>
          ))}
        </div>
        {scope === "Guild" && guilds.length > 0 && (
          <select
            value={guildId}
            onChange={(e) => setGuildId(e.target.value)}
            className="h-9 rounded-[9px] border border-[#dedaf8] bg-white px-3 text-[10px]"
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
            <section className="mb-4 grid min-h-[185px] grid-cols-3 items-end gap-3 rounded-[18px] bg-white px-5 pb-5 pt-4 sm:px-10">
              {[1, 0, 2]
                .filter((index) => topThree[index])
                .map((index) => {
                  const row = topThree[index];
                  const place = index + 1;
                  const heights = {
                    1: "h-[92px] bg-[#ffe39c]",
                    2: "h-16 bg-[#e6e4ee]",
                    3: "h-12 bg-[#f7d0b0]",
                  };
                  return (
                    <div
                      key={row.userId || row.username}
                      className="flex flex-col items-center justify-end"
                    >
                      <span className="mb-1 text-[18px] font-bold text-[#5b4bdb]">
                        {place}
                      </span>
                      <b className="text-[10px] text-[#211e3d]">
                        {row.username}
                        {row.userId === user.id ? " (You)" : ""}
                      </b>
                      <span className="mb-2 mt-1 text-[9px] text-[#55516d]">
                        {row.xp} XP
                      </span>
                      <div
                        className={`flex w-full items-center justify-center rounded-t-[12px] ${heights[place]}`}
                      >
                        <span className="text-[10px] font-bold text-[#39324f]">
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
                className="flex min-h-12 items-center gap-3 border-b border-[#f4f2fa] last:border-0"
              >
                <span className="w-4 text-[9px] text-[#9995b5]">
                  {index + 1}
                </span>
                <Avatar name={row.username} />
                <b className="flex-1 text-[10px] font-medium">
                  {row.username}
                  {row.userId === user.id ? " (You)" : ""}
                </b>
                <span className="text-[10px] font-semibold text-[#5b4bdb]">
                  {row.xp} XP
                </span>
              </div>
            ))}
            {!sorted.length && (
              <p className="py-5 text-center text-[10px] text-[#77749a]">
                No leaderboard entries yet.
              </p>
            )}
          </Panel>
        </>
      )}
    </>
  );
}
