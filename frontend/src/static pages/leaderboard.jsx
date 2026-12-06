import { useState } from "react";

export default function LeaderboardPage() {
  const [scope, setScope] = useState("Guild");
  const lowerRanks = [
    ["4", "Seungcheol", "1,540 XP"],
    ["5", "Mingyu", "1,320 XP"],
    ["6", "Gehlee", "1,105 XP"],
    ["7", "Jeo", "980 XP"],
  ];
  return (
    <>
      <div className="mb-5 flex justify-end">
        <div className="flex rounded-[11px] bg-[#eae7fb] p-1">
          {["Guild", "Class-wide"].map((item) => (
            <button
              key={item}
              onClick={() => setScope(item)}
              className={`rounded-[8px] px-4 py-1.5 text-[10px] ${scope === item ? "bg-white font-semibold text-[#5b4bdb] shadow-sm" : "text-[#77749a]"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <section className="mb-4 grid min-h-[193px] grid-cols-3 items-end gap-3 rounded-[18px] bg-white px-5 pb-5 pt-4 sm:px-10">
        <Podium
          place="2"
          medal="🥈"
          name="Jun"
          score="1,980 XP"
          height="h-16"
          color="bg-[#e6e4ee]"
        />
        <Podium
          place="1"
          medal="🥇"
          name="You"
          score="2,340 XP"
          height="h-[92px]"
          color="bg-[#ffe39c]"
        />
        <Podium
          place="3"
          medal="🥉"
          name="Jisoo"
          score="1,860 XP"
          height="h-12"
          color="bg-[#f7d0b0]"
        />
      </section>
      <section className="rounded-[18px] bg-white px-5 py-2 sm:px-7">
        {lowerRanks.map(([rank, name, score]) => (
          <div
            key={rank}
            className="flex h-[48px] items-center gap-3 border-b border-[#f5f3fb] last:border-0"
          >
            <span className="w-3 text-[10px] text-[#9995b5]">{rank}</span>
            <span className="size-7 rounded-full bg-[#f0eef9]" />
            <b className="flex-1 text-[11px] font-medium">{name}</b>
            <span className="text-[10px] font-medium text-[#5b4bdb]">
              {scope === "Guild" ? score : score.replace("XP", "XP")}
            </span>
          </div>
        ))}
      </section>
    </>
  );
}

function Podium({ place, medal, name, score, height, color }) {
  return (
    <div className="flex flex-col items-center justify-end">
      <span className="mb-1 text-[19px]">{medal}</span>
      <b className="text-[11px]">{name}</b>
      <span className="mb-2 mt-1 text-[9px] text-[#77749a]">{score}</span>
      <div
        className={`flex w-full items-center justify-center rounded-t-[12px] ${height} ${color}`}
      >
        <span className="text-[10px] font-bold text-[#5c587c]">{place}</span>
      </div>
    </div>
  );
}
