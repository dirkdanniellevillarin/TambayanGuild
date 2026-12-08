import logo from "../assets/Logo.png";
import Avatar from "./Avatar.jsx";

export default function Sidebar({
  user,
  navigation,
  activePage,
  editingDeck,
  onNavigate,
  onLogout,
}) {
  return (
    <aside className="flex flex-col rounded-2xl border border-line bg-panel p-4 shadow-sm dark:border-night-line dark:bg-night-panel dark:text-night-text xl:sticky xl:top-6 xl:h-[calc(100vh-48px)]">
      <div className="mb-5 flex items-center gap-3 border-b border-line px-2 pb-5 dark:border-night-line">
        <img src={logo} alt="Tambayan Guild logo" className="size-12 rounded-xl object-contain" />
        <span>
          <b className="block text-base leading-tight">Tambayan Guild</b>
          <span className="mt-1 block text-xs text-muted dark:text-night-muted">Study together</span>
        </span>
      </div>

      <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[.14em] text-muted dark:text-night-muted">
        Workspace
      </p>
      <nav aria-label="Main navigation" className="grid grid-cols-2 gap-1 lg:grid-cols-1">
        {navigation.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-current={activePage === key && !editingDeck ? "page" : undefined}
            onClick={() => onNavigate(key)}
            className={`rounded-xl px-3 py-3 text-left text-sm transition duration-200 ease-out motion-safe:hover:-translate-y-0.5 ${activePage === key && !editingDeck
              ? "bg-accent-soft font-semibold text-accent dark:bg-night-raised dark:text-night-text"
              : "text-ink-soft hover:bg-panel-soft dark:text-night-muted dark:hover:bg-night-raised"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-4 rounded-xl border border-line bg-panel-soft p-3 dark:border-night-line dark:bg-night-raised xl:mt-auto">
        <button
          type="button"
          onClick={() => onNavigate("profile")}
          aria-label="Open your profile"
          className="flex w-full items-center gap-3 text-left"
        >
          <Avatar name={user.username || "Student"} imageUrl={user.avatarUrl || ""} size="size-10" equippedAvatarCode={user.equippedAvatarCode} />
          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm">{user.username || "Student"}</b>
            <span className="mt-1 block text-xs text-muted dark:text-night-muted">{user.xp || 0} XP</span>
          </span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="ml-[52px] mt-2 text-xs font-semibold text-rose-600 hover:underline"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
