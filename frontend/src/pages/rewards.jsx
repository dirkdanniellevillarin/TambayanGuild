import { useCallback, useEffect, useState } from "react";
import { api, apiPost } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";

export default function RewardsPage({ user, onUserUpdate }) {
  const [items, setItems] = useState([]);
  const [owned, setOwned] = useState([]);
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const loadRewards = useCallback(async () => {
    const [storeRows, ownedRows, me] = await Promise.all([
      api("/api/rewards/store"),
      api(`/api/rewards/users/${user.id}`),
      api("/api/session"),
    ]);
    setItems(storeRows || []);
    setOwned(ownedRows || []);
    setProfile(me);
    onUserUpdate?.(me);
  }, [user.id, onUserUpdate]);
  useEffect(() => {
    loadRewards()
      .catch((event) => setError(error.message))
      .finally(() => setLoading(false));
  }, [loadRewards]);
  async function buyReward(code) {
    setError("");
    setNotice("");
    try {
      await apiPost(
        `/api/rewards/users/${user.id}/buyReward/${encodeURIComponent(code)}`,
        {},
      );
      setNotice("Reward purchased!");
      await loadRewards();
    } catch (error) {
      setError(error.message);
    }
  }
  const ownedRewardCodes = new Set(owned.map((entry) => entry.code));
  return (
    <>
      <PageHeading
        eyebrow="SPEND YOUR STUDY COINS"
        title="Rewards store"
        subtitle={`You have ${profile.coins || 0} coins to spend on profile rewards.`}
      />
      <ErrorBanner error={error} />
      {notice && <p className="mb-4 text-[10px] text-emerald-700">{notice}</p>}
      {loading ? (
        <Loading label="Loading rewards…" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const alreadyOwned = ownedRewardCodes.has(item.code);
            return (
              <Panel key={item.code}>
                <div className="mb-3 grid size-11 place-items-center rounded-xl bg-[#f0eef7] text-xs font-bold text-[#5943e3]">
                  {item.category === "AVATAR" ? "AV" : "RW"}
                </div>
                <h3 className="mb-1 mt-0 text-[12px] font-bold">{item.name}</h3>
                <p className="mb-4 mt-0 text-[10px] text-[#77749a]">
                  {item.description}
                </p>
                <div className="flex items-center justify-between">
                  <b className="text-[10px] text-[#5b4bdb]">
                    {item.price} coins
                  </b>
                  <PrimaryButton
                    disabled={alreadyOwned || (profile.coins || 0) < item.price}
                    onClick={() => buyReward(item.code)}
                  >
                    {alreadyOwned ? "Owned" : "Buy reward"}
                  </PrimaryButton>
                </div>
              </Panel>
            );
          })}
          {!items.length && (
            <Panel className="text-[10px] text-[#77749a]">
              The rewards store is empty right now.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
