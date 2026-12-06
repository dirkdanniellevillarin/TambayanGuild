const badges = [
  ["🥇", "First Win"],
  ["📚", "Bookworm"],
  ["⚡", "Quick Draw"],
  ["🧠", "Big Brain"],
  ["👑", "Guild Champion"],
];

export default function DashboardPage({ onNavigate }) {
  return (
    <div className="space-y-5">
      <section className="grid gap-3 lg:grid-cols-[minmax(0,2.33fr)_minmax(280px,1fr)]">
        <div className="rounded-[20px] bg-[#5b4bdb] px-6 py-5 text-white sm:px-7">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="m-0 text-[18px] font-semibold">Level 7 · Scholar</h2>
            <span className="text-[11px]">1,240 / 1,500 XP</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/20">
            <div className="h-full w-[83%] bg-[#ffcc43]" />
          </div>
          <p className="mb-0 mt-3 text-[11px] text-violet-100">
            260 XP to Level 8 · keep your streak going for a bonus
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            ["148", "Cards studied"],
            ["9", "Quizzes"],
            ["6", "Badges"],
          ].map(([value, label]) => (
            <div
              key={label}
              className="flex min-h-[88px] flex-col justify-center rounded-[18px] bg-white px-3 text-center"
            >
              <b className="text-[24px] leading-tight text-[#242140]">
                {value}
              </b>
              <span className="mt-1 text-[10px] text-[#797697]">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-[18px] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[13px] font-bold">🎯 Daily quest</h3>
            <span className="text-[11px] font-bold text-[#f0a500]">+50 XP</span>
          </div>
          <p className="mb-2 mt-3 text-[11px] text-[#77749a]">
            Review 10 flashcards in any deck · 6 / 10
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-[#ebe8ff]">
            <div className="h-full w-[48%] bg-[#20b879]" />
          </div>
          <button
            onClick={() => onNavigate("quests")}
            className="mt-2 text-[11px] font-medium text-[#5b4bdb]"
          >
            View all quests →
          </button>
        </div>
        <button
          onClick={() => onNavigate("leaderboard")}
          className="rounded-[18px] bg-[#ebe8ff] p-5 text-left transition hover:bg-[#e4dfff]"
        >
          <h3 className="m-0 text-[13px] font-bold">CSIT Study Squad</h3>
          <p className="mb-2 mt-3 text-[11px] text-[#5b4bdb]">
            🏆 Rank #2 this week · 1,860 XP
          </p>
          <span className="text-[11px] font-medium text-[#5b4bdb]">
            View leaderboard →
          </span>
        </button>
      </section>

      <section className="rounded-[18px] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="m-0 text-[13px] font-bold">Your badges</h3>
          <button
            onClick={() => onNavigate("profile")}
            className="text-[11px] font-medium text-[#5b4bdb]"
          >
            See all
          </button>
        </div>
        <div className="flex flex-wrap gap-4 sm:gap-5">
          {badges.map(([icon, name]) => (
            <div
              className="flex w-[58px] flex-col items-center gap-1"
              key={name}
            >
              <span className="grid size-11 place-items-center rounded-full bg-[#fff4d8] text-xl">
                {icon}
              </span>
              <span className="whitespace-nowrap text-[9px] text-[#5c587c]">
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
