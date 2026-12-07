import logo from "../assets/Logo.png";
import Avatar from "./Avatar.jsx";
export default function Sidebar({
  user,
  navigation,
  activePage,
  editingDeck,
  onNavigate,
  onLogout,
  darkMode,
  onToggleDarkMode,
}) {
  return (
    <aside
      className={`flex flex-col rounded-2xl border border-[#e5e4eb] bg-white p-4 shadow-sm
        dark:border-[#39364a] dark:bg-[#242236] dark:text-[#f4f3fa]
        lg:sticky lg:top-5 lg:h-[calc(100vh-40px)]`}
    >
      <div className="mb-5 flex items-center gap-2 px-2">
        <img
          src={logo}
          alt="Tambayan Guild logo"
          className="size-8 rounded-[10px] object-contain"
        />
        <b className="text-[12px]">Tambayan Guild</b>
      </div>
      <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
        {navigation.map(([key, label]) => (

          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`flex items-center rounded-lg px-3 py-3 text-left text-sm
              transition-transform duration-200 ease-out motion-safe:hover:-translate-y-0.5
              hover:shadow-sm ${activePage === key && !editingDeck
                ? "bg-[#eeeaff] font-semibold text-[#5943e3]"
                : "text-[#686581] hover:bg-[#f7f6fb] dark:text-[#d5d3e0] dark:hover:bg-[#302d43]"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <button
        onClick={onToggleDarkMode}
        className="mt-4 rounded-lg bg-[#f0eef7] px-3 py-3 text-left text-sm text-[#555467] transition-transform duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:shadow-sm dark:bg-[#302d43] dark:text-[#d5d3e0]"
      >

        {darkMode ? "Light mode" : "Dark mode"}
      </button>
      <div className="mt-auto hidden min-h-24 rounded-xl bg-[#f7f7fa] p-4 dark:bg-[#302d43] lg:block">

        <button
          onClick={() => onNavigate("profile")}
          aria-label="Open your profile"
          className="flex w-full items-start gap-2 text-left"
        >


          <Avatar name={user.username || "Student"} imageUrl={user.avatarUrl || ""} size="size-10" />
          <span className="min-w-0 flex-1">
            <b className="block truncate text-[10px]">{user.username || "Student"}</b>

            <span className="text-[9px] text-[#77749a]">{user.xp || 0} XP</span>
          </span>
        </button>

        <button
          onClick={onLogout}
          title="Log out"
          className="ml-14 mt-1 block text-[10px] text-rose-500"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
