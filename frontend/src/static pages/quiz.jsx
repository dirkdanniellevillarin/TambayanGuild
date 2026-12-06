import { useState } from "react";

const answers = [
  ["A", "Stack"],
  ["B", "Queue"],
  ["C", "Binary tree"],
  ["D", "Hash table"],
];
const scores = [
  ["Mika", "320"],
  ["You", "280"],
  ["Jun", "240"],
  ["Ana", "190"],
];

export default function QuizPage({
  onNavigate,
  deckName = "Data Structures Midterm",
}) {
  const [selected, setSelected] = useState("B");
  const [locked, setLocked] = useState(false);
  return (
    <div className="min-h-screen bg-[#f6f5ff]">
      <header className="flex h-16 items-center justify-between border-b border-[#e6e3f7] bg-white px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("decks")}
            aria-label="Exit quiz"
            className="text-xl text-[#77749a] hover:text-[#1e1b3a]"
          >
            ×
          </button>
          <b className="text-[13px]">{deckName}</b>
          <span className="rounded-full bg-[#ffe7e8] px-2.5 py-1 text-[9px] font-semibold text-[#dd4751]">
            ● LIVE · 4 players
          </span>
        </div>
        <b className="text-[15px] text-[#f0a500]">◴ 0:18</b>
      </header>
      <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_256px]">
        <section>
          <div className="mb-4">
            <p className="mb-2 text-[10px] text-[#77749a]">Question 4 of 10</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#e6e2f7]">
              <div className="h-full w-[40%] bg-[#5b4bdb]" />
            </div>
          </div>
          <div className="mb-4 rounded-[16px] border border-[#e6e3f7] bg-white px-6 py-5">
            <h1 className="m-0 text-[21px] font-bold leading-tight tracking-[-.35px] sm:text-[23px]">
              Which data structure follows First-In, First-Out (FIFO) ordering?
            </h1>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {answers.map(([key, answer]) => (
              <button
                disabled={locked}
                key={key}
                onClick={() => setSelected(key)}
                className={`flex min-h-[56px] items-center gap-3 rounded-[14px] border px-4 text-left text-[13px] transition ${selected === key ? "border-[1.5px] border-[#5b4bdb] bg-[#eeeaff]" : "border-[#e1ddf5] bg-white hover:bg-[#faf9ff]"}`}
              >
                <span
                  className={`grid size-7 place-items-center rounded-full text-[11px] font-bold ${selected === key ? "bg-[#5b4bdb] text-white" : "bg-[#f0eef9] text-[#5b587d]"}`}
                >
                  {key}
                </span>
                {answer}
              </button>
            ))}
          </div>
          <button
            onClick={() => setLocked(true)}
            disabled={locked}
            className="mt-3 h-[38px] w-full rounded-[10px] bg-[#5b4bdb] text-[11px] font-semibold text-white hover:bg-[#4e3fc2] disabled:bg-[#26b879]"
          >
            {locked ? "Answer locked ✓" : "Lock in answer"}
          </button>
        </section>
        <aside className="h-fit rounded-[16px] border border-[#e6e3f7] bg-white p-4">
          <h2 className="mb-3 mt-0 text-[12px] font-bold">Live scores</h2>
          {scores.map(([name, score], index) => (
            <div
              key={name}
              className={`mb-1.5 flex h-10 items-center gap-2 rounded-[10px] px-2.5 text-[11px] last:mb-0 ${name === "You" ? "bg-[#eeeaff]" : "bg-[#f7f6ff]"}`}
            >
              <span className="w-3 text-[10px] text-[#8581a3]">
                {index + 1}
              </span>
              <span className="grid size-6 place-items-center rounded-full bg-white">
                🙂
              </span>
              <b className="flex-1 font-medium">{name}</b>
              <b className={name === "You" ? "text-[#5b4bdb]" : ""}>{score}</b>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
