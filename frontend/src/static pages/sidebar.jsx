const links = [
  ["dashboard", "🏠", "Dashboard"],
  ["guilds", "🏰", "Guilds"],
  ["decks", "📚", "Decks"],
  ["quests", "🎯", "Quests"],
  ["leaderboard", "🏆", "Leaderboard"],
  ["profile", "🙂", "Profile"],
];

export default function Sidebar({ active, user, onNavigate, onLogout }) {
  const name = user.username || "Alex";
  return (
    <aside className="flex shrink-0 flex-col border-b border-[#e6e3f7] bg-white px-3 py-4 lg:min-h-screen lg:w-[240px] lg:border-b-0 lg:border-r lg:px-4 lg:pb-6 lg:pt-7">
      <div className="mb-4 flex items-center gap-[10px] px-1.5 pb-2 lg:mb-5 lg:pb-1">
        <span className="grid size-9 place-items-center rounded-[11px] bg-[#5b4bdb] text-lg text-white">
          🛡️
        </span>
        <span className="text-[13px] font-bold text-[#1e1b3a]">
          Tambayan Guild
        </span>
      </div>
      <nav className="flex gap-1 overflow-x-auto lg:flex-1 lg:flex-col lg:overflow-visible">
        {links.map(([id, icon, label]) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-[9px] text-left text-[12px] transition ${active === id ? "bg-[#eeeaff] font-semibold text-[#5b4bdb]" : "text-[#5b587d] hover:bg-[#f7f6ff]"}`}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
      <div className="mt-5 hidden items-center gap-2.5 rounded-xl bg-[#f6f5ff] px-3 py-2 lg:flex">
        <span className="grid size-8 place-items-center rounded-full bg-[#ece9ff]">
          🙂
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[11px] font-semibold text-[#302d50]">
            {name}
          </span>
          <span className="block text-[10px] text-[#8885a7]">
            Level 7 · 1,240 XP
          </span>
        </span>
        <button
          onClick={onLogout}
          aria-label="Log out"
          className="ml-auto text-xs text-[#817da1] hover:text-[#5b4bdb]"
        >
          ↪
        </button>
      </div>
    </aside>
  );
}
