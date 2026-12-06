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

export default function ProfilePage({ user, onUserUpdate }) {
  const [profile, setProfile] = useState(user);
  const [badges, setBadges] = useState([]);
  const [name, setName] = useState(user.username || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl || "");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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
          <Panel className="flex flex-col items-center text-center">
            <Avatar name={profile.username} size="size-28" imageUrl={avatarPreview || profile.avatarUrl} />
            <h3 className="mb-1 mt-3 text-[15px] font-bold">
              {profile.username}
            </h3>
            <p className="m-0 text-[10px] text-[#77749a]">{profile.email}</p>
            <div className="mt-4 grid w-full grid-cols-3 gap-2">
              <Stat label="XP" value={profile.xp || 0} />
              <Stat label="Coins" value={profile.coins || 0} />
              <Stat label="Badges" value={badges.length} />
            </div>
          </Panel>
          <div className="space-y-4">
            <Panel>
              <h3 className="mb-3 mt-0 text-[12px] font-bold">Edit profile</h3>
              <form onSubmit={save} className="space-y-3">
                <label className="block text-[10px] font-medium">
                  Display name
                  <TextInput
                    required
                    maxLength="40"
                    className="mt-1"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label className="block text-[11px] font-semibold text-[#211e3d] dark:text-[#f4f3fa]">
                  Choose a photo from your device
                  <input
                    type="file"
                    accept="image/*"
                    className="mt-2 block w-full cursor-pointer rounded-lg border border-[#dedaf8] bg-white p-2 text-[10px] text-[#4a476b] file:mr-3 file:rounded-md file:border-0 file:bg-[#5b4bdb] file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-[#4e3fc2] dark:border-[#49425f] dark:bg-[#302b45] dark:text-[#f4f1ff]"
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
                  <span className="mt-2 block text-[9px] font-normal text-[#77749a] dark:text-[#c4c1d4]">Select an image file. It will be resized before it is saved.</span>
                </label>
                {notice && (
                  <p className="m-0 text-[10px] text-emerald-700">{notice}</p>
                )}
                <PrimaryButton type="submit">Save changes</PrimaryButton>
              </form>
            </Panel>
            <Panel>
              <h3 className="mb-3 mt-0 text-[12px] font-bold">
                Badge showcase
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {badges.map((entry) => {
                  const badge = entry.badge || entry;
                  return (
                    <div
                      key={badge.id || badge.code || badge.name}
                      className="rounded-xl bg-[#f8f7fd] p-3"
                    >
                      <span className="text-xl">{badge.icon || "🏅"}</span>
                      <b className="ml-2 text-[10px]">{badge.name}</b>
                      {badge.description && (
                        <p className="mb-0 mt-1 text-[9px] text-[#77749a]">
                          {badge.description}
                        </p>
                      )}
                    </div>
                  );
                })}
                {!badges.length && (
                  <p className="text-[10px] text-[#77749a]">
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
        // Keep the saved image small enough for a profile avatar.
        resolve(canvas.toDataURL("image/jpeg", 0.5));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
 
