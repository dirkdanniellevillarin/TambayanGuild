const questItems = [
  ["Log in today", "Done", "+10 XP", true],
  ["Review 10 flashcards", "6 / 10", "+50 XP", false],
  ["Win a group quiz", "0 / 1", "+100 XP", false],
  ["Add 3 cards to a shared deck", "1 / 3", "+30 XP", false],
];

export default function QuestsPage() {
  return (
    <div className="space-y-4">
      <section className="grid gap-3 lg:grid-cols-2">
        <div className="flex min-h-[89px] items-center gap-4 rounded-[18px] bg-[#fff3d6] px-5">
          <span className="text-[32px]">🔥</span>
          <div>
            <h2 className="m-0 text-[16px] font-bold">12-day streak</h2>
            <p className="mb-0 mt-1 text-[10px] text-[#8b671d]">
              Guild streak: 5 days with CSIT Study Squad
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-[18px] bg-white px-5 py-4">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
            <div
              className="flex flex-col items-center gap-2"
              key={`${day}-${index}`}
            >
              <span className="text-[9px] text-[#77749a]">{day}</span>
              <span
                className={`grid size-6 place-items-center rounded-full text-[10px] ${index < 5 ? "bg-[#29b87c] text-white" : "bg-[#eeeaff] text-transparent"}`}
              >
                {index < 5 ? "✓" : "·"}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-3 lg:grid-cols-2">
        {questItems.map(([title, progress, reward, done]) => (
          <div
            key={title}
            className="flex min-h-[74px] items-center gap-3 rounded-[15px] bg-white px-4"
          >
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full text-[11px] ${done ? "bg-[#57c99c] text-white" : "bg-[#eeeaff] text-transparent"}`}
            >
              {done ? "✓" : "·"}
            </span>
            <div className="flex-1">
              <h3 className="m-0 text-[11px] font-semibold">{title}</h3>
              <p className="mb-0 mt-1 text-[10px] text-[#9995b5]">{progress}</p>
            </div>
            <span className="text-[10px] font-semibold text-[#eea300]">
              {reward}
            </span>
          </div>
        ))}
      </section>
      <button className="flex min-h-[57px] w-full items-center gap-3 rounded-[16px] bg-[#5b4bdb] px-5 text-left text-white hover:bg-[#4e3fc2]">
        <span className="text-xl">🎁</span>
        <span>
          <b className="block text-[12px]">Complete all quests</b>
          <span className="mt-0.5 block text-[10px] text-violet-100">
            Unlock a bonus chest with +100 XP
          </span>
        </span>
      </button>
    </div>
  );
}
