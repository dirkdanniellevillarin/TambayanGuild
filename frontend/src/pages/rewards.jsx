import { useEffect, useState } from "react";
import { api, apiPost, apiPut } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import rewardsImage from "../assets/rewards.png";
import useAutoRefresh from "../hooks/useAutoRefresh.js";
export default function RewardsPage({ user, onUserUpdate }) {
  const [items, setItems] = useState([]);
  const [owned, setOwned] = useState([]);
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function loadRewards() {
    const [storeRows, ownedRows, me] = await Promise.all([
      api("/api/rewards/store"),
      api(`/api/rewards/users/${user.id}`),
      api("/api/session"),
    ]);
    setItems(storeRows || []);
    setOwned(ownedRows || []);
    setProfile(me);
    onUserUpdate?.(me);
  }
  useAutoRefresh(() => loadRewards().catch(() => {}), 10000);
  useEffect(() => {
    loadRewards()
      .catch((error) => setError(error.message))
      .finally(() => setLoading(false));
  }, [user.id]);
  async function buyReward(code) {
    setError("");
    setNotice("");
    try {
      await apiPost(
        `/api/rewards/users/${user.id}/purchase/${encodeURIComponent(code)}`,
        {},
      );
      setNotice("Reward purchased!");
      await loadRewards();
    } catch (error) {
      setError(error.message);
    }
  }
  async function equipReward(code) {
    setError("");
    setNotice("");
    try {
      await apiPut(`/api/rewards/users/${user.id}/equip/${encodeURIComponent(code)}`, {});
      setNotice("Reward equipped on your profile.");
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

      {notice && <p className="mb-4 text-xs text-emerald-700">{notice}</p>}

      {loading ? (
        <Loading label="Loading rewards…" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const alreadyOwned = ownedRewardCodes.has(item.code);
            const isBoost = item.category === "BOOST";
            const isEquipped = item.category === "AVATAR"
              ? profile.equippedAvatarCode === item.code
              : profile.equippedThemeCode === item.code;
            return (
              <Panel key={item.code}>

                <div className="mb-3 grid size-11 place-items-center rounded-xl bg-panel-soft p-2">
                  <img src={rewardsImage} alt="" className="size-full object-contain" />
                </div>
                <h3 className="mb-1 mt-0 text-sm font-bold">{item.name}</h3>
                <p className="mb-4 mt-0 text-xs text-muted">
                  {item.description}
                </p>
                <div className="flex items-center justify-between">
                  <b className="text-xs text-accent">
                    {item.price} coins
                  </b>

                  {alreadyOwned && isBoost ? (
                    <PrimaryButton disabled>Active</PrimaryButton>
                  ) : alreadyOwned ? (
                    <PrimaryButton disabled={isEquipped} onClick={() => equipReward(item.code)}>
                      {isEquipped ? "Equipped" : "Equip"}
                    </PrimaryButton>
                  ) : (
                    <PrimaryButton
                      disabled={(profile.coins || 0) < item.price}
                      onClick={() => buyReward(item.code)}
                    >
                      Buy reward
                    </PrimaryButton>
                  )}
                </div>
              </Panel>
            );
          })}

          {!items.length && (
            <Panel className="text-xs text-muted">
              The rewards store is empty right now.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
