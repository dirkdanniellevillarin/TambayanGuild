import { useEffect, useState } from "react";
import { api, apiPut } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TextInput from "../components/TextInput.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Avatar from "../components/Avatar.jsx";
import Stat from "../components/Stat.jsx";
import useAutoRefresh from "../hooks/useAutoRefresh.js";

export default function ProfilePage({ user, onUserUpdate }) {
  const [profile, setProfile] = useState(user);
  const [badges, setBadges] = useState([]);
  const [name, setName] = useState(user.username || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl || "");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useAutoRefresh(async () => {
    try {
      const [me, badgeRows] = await Promise.all([
        api("/api/session"),
        api("/api/session/badges"),
      ]);
      setProfile(me);
      setBadges(badgeRows || []);
      onUserUpdate?.(me);
      if (!avatarFile && name === profile.username) {
        setName(me.username || "");
        setAvatarPreview(me.avatarUrl || "");
      }
    } catch {
      // Keep the last saved profile visible if the server is briefly unavailable.
    }
  }, 10000);

  useEffect(() => {
    Promise.all([api("/api/session"), api("/api/session/badges")])
      .then(([me, badgeRows]) => {
        setProfile(me);
        setName(me.username || "");
        setAvatarPreview(me.avatarUrl || "");
        setBadges(badgeRows || []);
        onUserUpdate?.(me);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!avatarFile) return;
    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);
  
  async function save(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const imageUrlToSave = avatarFile
        ? await makeSmallAvatar(avatarFile)
        : profile.avatarUrl || "";
      const updated = await apiPut("/api/session/profile", {
        displayName: name,
        avatarUrl: imageUrlToSave,
      });
      setProfile(updated);
      setAvatarFile(null);
      setAvatarPreview(updated.avatarUrl || imageUrlToSave);
      onUserUpdate?.(updated);
      setNotice("Your profile was saved.");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="Profile"
        subtitle="Manage your account and see the badges you have earned."
      />
      <ErrorBanner error={error} />
      {loading ? (
        <Loading label="Loading your profile…" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(220px,.75fr)_minmax(0,1.5fr)]">
          <Panel className={`flex flex-col items-center text-center ${profile.equippedThemeCode === "theme-violet" ? "border-accent bg-accent-soft/40 dark:bg-accent/10" : ""}`}>
            <Avatar name={profile.username} size="size-28" imageUrl={avatarPreview || profile.avatarUrl} equippedAvatarCode={profile.equippedAvatarCode} />
            <h3 className="mb-1 mt-3 text-base font-bold">
              {profile.username}
            </h3>
            <p className="m-0 text-xs text-muted">{profile.email}</p>
            <div className="mt-4 grid w-full grid-cols-3 gap-2">
              <Stat label="XP" value={profile.xp || 0} />
              <Stat label="Coins" value={profile.coins || 0} />
              <Stat label="Badges" value={badges.length} />
            </div>
          </Panel>
          <div className="space-y-4">
            <Panel>
              <h3 className="mb-3 mt-0 text-sm font-bold">Edit profile</h3>
              <form onSubmit={save} className="space-y-3">
                <label className="block text-xs font-medium">
                  Display name
                  <TextInput
                    required
                    maxLength="40"
                    className="mt-1"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label className="block text-sm font-semibold text-ink dark:text-night-text">
                  Choose a photo from your device
                  <input
                    type="file"
                    accept="image/*"
                    className="mt-2 block w-full cursor-pointer rounded-lg border border-line bg-white p-2 text-xs text-ink-soft file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-accent-hover dark:border-night-line dark:bg-night-raised dark:text-night-text"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      if (!file.type.startsWith("image/")) {
                        setError("Choose an image file, such as JPG or PNG.");
                        return;
                      }
                      setError("");
                      setAvatarFile(file);
                    }}
                  />
                  <span className="mt-2 block text-xs font-normal text-muted dark:text-night-muted">Select an image file. It will be resized before it is saved.</span>
                </label>
                {notice && (
                  <p className="m-0 text-xs text-emerald-700">{notice}</p>
                )}
                <PrimaryButton type="submit">Save changes</PrimaryButton>
              </form>
            </Panel>
            <Panel>
              <h3 className="mb-3 mt-0 text-sm font-bold">
                Badge showcase
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {badges.map((entry) => {
                  const badge = entry.badge || entry;
                  return (
                    <div
                      key={badge.id || badge.code || badge.name}
                      className="flex items-center gap-2 rounded-xl border border-line bg-panel-soft p-3 dark:border-night-line dark:bg-night-raised"
                    >
                      <span className="grid size-8 place-items-center rounded-full bg-warning-soft text-xs font-semibold text-warning">
                        {badge.name?.slice(0, 1) || "B"}
                      </span>
                      <b className="ml-2 text-sm">{badge.name}</b>
                      {badge.description && (
                        <p className="mb-0 mt-1 text-xs text-muted">
                          {badge.description}
                        </p>
                      )}
                    </div>
                  );
                })}
                {!badges.length && (
                  <p className="text-xs text-muted">
                    Earn badges by completing study activities.
                  </p>
                )}
              </div>
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}

function makeSmallAvatar(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("That photo could not be opened."));
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSide = 120;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Could not prepare that photo."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.5));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
 
