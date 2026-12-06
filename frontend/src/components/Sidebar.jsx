import emoji from "../assets/emoji.js";

export default function Sidebar({ user, navigation, activePage, editingDeck, onNavigate, onLogout, darkMode, onToggleDarkMode }) {
  const initials = (user.username || "S")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="app-panel flex flex-col rounded-[18px] bg-white p-3 lg:sticky lg:top-5 lg:h-[calc(100vh-40px)]">
      <div className="mb-5 flex items-center gap-2 px-2">
        <span className="grid size-8 place-items-center rounded-[10px] bg-[#5b4bdb] text-sm text-white">{emoji.quiz}</span>
        <b className="text-[12px]">Tambayan Guild</b>
      </div>
      <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
        {navigation.map(([key, label, icon]) => (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`flex items-center gap-2 rounded-[9px] px-2.5 py-2 text-left text-[10px] ${activePage === key && !editingDeck ? "bg-[#eeeaff] font-semibold text-[#5b4bdb]" : "text-[#686581] hover:bg-[#f7f6fb]"}`}
          >
            <span>{icon}</span>{label}
          </button>
        ))}
      </nav>
      <button onClick={onToggleDarkMode} className="mt-3 rounded-[9px] bg-[#f7f6fc] px-2.5 py-2 text-left text-[10px] text-[#686581]">
        {darkMode ? "☀️ Light mode" : "🌙 Dark mode"}
      </button>
      <div className="mt-auto hidden items-center gap-2 rounded-xl bg-[#f7f6fc] p-2 lg:flex">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eeeaff] text-[10px] font-bold text-[#5b4bdb]">{initials}</span>
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[9px]">{user.username}</b>
          <span className="text-[8px] text-[#77749a]">{user.xp || 0} XP</span>
        </div>
        <button onClick={onLogout} title="Log out" className="text-[9px] text-rose-500">Log out</button>
      </div>
    </aside>
  );
}
