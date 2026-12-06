import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Meter from "../components/Meter.jsx";

export default function QuestsPage() {
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/session/quests")
      .then((rows) => setQuests(rows || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  
  return (
    <>
      <PageHeading
        eyebrow="SMALL STEPS, STEADY XP"
        title="Daily quests"
        subtitle="Complete activities to earn XP and keep your streak going."
      />
      <ErrorBanner error={error} />
      {loading ? (
        <Loading label="Loading your quests…" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {quests.map(({ quest, progress, completed }) => (
            <Panel key={quest.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="m-0 text-[13px] font-semibold">
                    {quest.name}
                  </h3>
                  <p className="mb-3 mt-1 text-[10px] text-[#77749a]">
                    {quest.description}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${completed ? "bg-emerald-50 text-emerald-700" : "bg-[#eeeaff] text-[#5b4bdb]"}`}
                >
                  {completed ? "Done" : `+${quest.rewardXp} XP`}
                </span>
              </div>
              <Meter value={progress} max={quest.targetCount} />
              <p className="mb-0 mt-2 text-[9px] text-[#77749a]">
                {progress} / {quest.targetCount}
                {quest.rewardCoins ? ` · +${quest.rewardCoins} coins` : ""}
              </p>
            </Panel>
          ))}
          {!quests.length && (
            <Panel className="text-[10px] text-[#77749a]">
              No quests are available right now.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}

 