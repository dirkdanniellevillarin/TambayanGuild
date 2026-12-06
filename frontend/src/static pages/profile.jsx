import { useState } from "react";

const badges = [
  ["🥇", "First Win"],
  ["📚", "Bookworm"],
  ["⚡", "Quick Draw"],
  ["🧠", "Big Brain"],
  ["👑", "Guild Champion"],
  ["🌟", "Perfect Week"],
];

export default function ProfilePage({ user = {}, onLogout }) {
  const [displayName, setDisplayName] = useState(user.username || "Alex");
  const [saved, setSaved] = useState(false);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(250px,340px)_minmax(0,1fr)]">
      <section className="min-h-[410px] rounded-[18px] bg-white p-6 text-center">
        <div className="mx-auto mt-1 size-20 rounded-full bg-[#ece9ff]" />
        <h2 className="mb-1 mt-3 text-[16px] font-bold">{displayName}</h2>
        <p className="mb-4 mt-0 text-[10px] text-[#77749a]">
          {user.email || "alex@school.edu"} · Level 7
        </p>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {[
            ["1,240", "XP"],
            ["12", "Streak"],
            ["2", "Guilds"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-[12px] bg-[#f6f5ff] py-2">
              <b className="block text-[13px]">{value}</b>
              <span className="text-[9px] text-[#77749a]">{label}</span>
            </div>
          ))}
        </div>
        <button
          onClick={onLogout}
          className="text-[10px] font-medium text-[#dc5662]"
        >
          Log out
        </button>
      </section>
      <div className="space-y-4">
        <section className="rounded-[18px] bg-white p-5">
          <h3 className="mb-3 mt-0 text-[13px] font-bold">Badge showcase</h3>
          <div className="flex flex-wrap gap-3">
            {badges.map(([icon, label]) => (
              <div
                key={label}
                className="flex w-[55px] flex-col items-center gap-1"
              >
                <span className="grid size-10 place-items-center rounded-full bg-[#fff3d7] text-lg">
                  {icon}
                </span>
                <span className="text-center text-[8px] text-[#5c587c]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-[18px] bg-white p-5">
          <h3 className="mb-3 mt-0 text-[13px] font-bold">Edit profile</h3>
          <label
            className="mb-1.5 block text-[10px] text-[#4a476b]"
            htmlFor="profile-name"
          >
            Display name
          </label>
          <input
            id="profile-name"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setSaved(false);
            }}
            className="mb-3 h-9 w-full rounded-[10px] border border-[#dedaf8] px-3 text-[10px] outline-none placeholder:text-[#aaa6ca] focus:border-[#5b4bdb]"
            placeholder="Alex the Scholar"
          />
          <label
            className="mb-1.5 block text-[10px] text-[#4a476b]"
            htmlFor="profile-avatar"
          >
            Avatar
          </label>
          <select
            id="profile-avatar"
            className="mb-3 h-9 w-full rounded-[10px] border border-[#dedaf8] bg-white px-3 text-[10px] text-[#9995b5]"
          >
            <option>Choose an avatar</option>
            <option>Scholar</option>
            <option>Explorer</option>
            <option>Wizard</option>
          </select>
          <button
            onClick={() => setSaved(true)}
            className="h-9 w-full rounded-[10px] bg-[#5b4bdb] text-[10px] font-semibold text-white"
          >
            {saved ? "Changes saved ✓" : "Save changes"}
          </button>
        </section>
        <button className="flex w-full items-center gap-3 rounded-[16px] bg-white p-4 text-left">
          <span className="text-xl">🛍️</span>
          <span className="flex-1">
            <b className="block text-[11px]">Rewards store</b>
            <span className="mt-0.5 block text-[9px] text-[#77749a]">
              320 coins to spend on cosmetic profile items
            </span>
          </span>
          <span className="text-lg text-[#9995b5]">›</span>
        </button>
      </div>
    </div>
  );
}
