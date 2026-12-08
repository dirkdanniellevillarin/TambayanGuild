import logo from "../assets/Logo.png";

const features = [
  ["01", "Shared flashcard decks"],
  ["02", "Live trivia with your guild"],
  ["03", "Daily quests and progress"],
];

export default function BrandPanel() {
  return (
    <aside className="flex items-center bg-ink px-6 py-10 text-white md:px-10 lg:px-16">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-8 flex items-center gap-3">
          <img src={logo} alt="Tambayan Guild logo" className="size-16 rounded-2xl object-contain sm:size-20" />
          <span className="font-display text-xl font-semibold tracking-wide sm:text-2xl">Tambayan Guild</span>
        </div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-white/65">
          A better way to study together
        </p>
        <h1 className="mb-5 max-w-md font-display text-4xl font-normal leading-tight tracking-tight sm:text-5xl">
          Make study time count.
        </h1>
        <p className="mb-8 max-w-md text-base leading-7 text-white/75">
          Bring your study group together with shared decks, quick quizzes, and small daily goals.
        </p>
        <ul className="m-0 grid list-none gap-4 border-t border-white/20 p-0 pt-5 text-sm text-white/90">
          {features.map(([number, label]) => (
            <li key={number} className="flex items-center gap-4">
              <span className="font-semibold tabular-nums text-white/55">{number}</span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
