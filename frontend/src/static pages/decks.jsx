import { useState } from "react";

const decks = [
  {
    title: "Data Structures Midterm",
    count: 42,
    author: "Mika",
    tag: "DSA",
    emoji: "🌳",
    progress: 70,
    tone: "bg-[#e8f5c9]",
  },
  {
    title: "Networking Basics",
    count: 28,
    author: "Jun",
    tag: "Net",
    emoji: "🌐",
    progress: 40,
    tone: "bg-[#fff2d2]",
  },
  {
    title: "Discrete Math Proofs",
    count: 35,
    author: "You",
    tag: "Math",
    emoji: "➗",
    progress: 20,
    tone: "bg-[#fff2d2]",
  },
  {
    title: "OOP Concepts",
    count: 30,
    author: "Ana",
    tag: "OOP",
    emoji: "🧩",
    progress: 90,
    tone: "bg-[#e7f7d7]",
  },
  {
    title: "Database Normalization",
    count: 24,
    author: "Mika",
    tag: "DB",
    emoji: "🗄️",
    progress: 10,
    tone: "bg-[#fff1d7]",
  },
];

export default function DecksPage({ onNavigate }) {
  const [guild, setGuild] = useState("CSIT Study Squad");
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setGuild("CSIT Study Squad")}
            className={`rounded-full px-3 py-2 text-[10px] font-semibold ${guild === "CSIT Study Squad" ? "bg-[#211e3d] text-white" : "bg-white text-[#4a476b]"}`}
          >
            CSIT Study Squad
          </button>
          <button
            onClick={() => setGuild("Calculus Crew")}
            className={`rounded-full px-3 py-2 text-[10px] font-semibold ${guild === "Calculus Crew" ? "bg-[#211e3d] text-white" : "bg-white text-[#4a476b]"}`}
          >
            Calculus Crew
          </button>
        </div>
        <button className="rounded-[10px] bg-[#5b4bdb] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#4e3fc2]">
          ＋ New deck
        </button>
      </div>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {decks.map((deck) => (
          <article className="rounded-[18px] bg-white p-4" key={deck.title}>
            <div className="mb-3 flex items-center gap-3">
              <span
                className={`grid size-11 place-items-center rounded-[13px] text-lg ${deck.tone}`}
              >
                {deck.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="m-0 truncate text-[12px] font-bold">
                  {deck.title}
                </h3>
                <p className="mb-0 mt-1 text-[10px] text-[#77749a]">
                  {deck.count} cards · by {deck.author}
                </p>
              </div>
              <span className="rounded-full bg-[#eeeaff] px-2 py-1 text-[9px] font-medium text-[#5b4bdb]">
                {deck.tag}
              </span>
            </div>
            <div className="mb-2 h-1.5 rounded-full bg-[#ebe8ff]">
              <div
                className="h-1.5 rounded-full bg-[#26b879]"
                style={{ width: `${deck.progress}%` }}
              />
            </div>
            <p className="mb-3 mt-0 text-[9px] text-[#77749a]">
              {deck.progress}% mastered
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigate("editDeck", deck.title)}
                className="rounded-[9px] bg-[#f4f2ff] py-2 text-[10px] font-medium text-[#4a476b] hover:bg-[#ebe8ff]"
              >
                Edit cards
              </button>
              <button
                onClick={() => onNavigate("quiz", deck.title)}
                className="rounded-[9px] bg-[#5b4bdb] py-2 text-[10px] font-semibold text-white hover:bg-[#4e3fc2]"
              >
                ▶ Start quiz
              </button>
            </div>
          </article>
        ))}
        <button className="flex min-h-[177px] flex-col items-center justify-center rounded-[18px] border border-dashed border-[#c8c2f3] bg-transparent text-[#5b4bdb] hover:bg-white/60">
          <span className="text-2xl">＋</span>
          <span className="mt-1 text-[10px]">Create a shared deck</span>
        </button>
      </section>
    </>
  );
}
