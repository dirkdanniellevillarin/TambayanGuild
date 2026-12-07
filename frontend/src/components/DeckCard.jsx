import Panel from "./Panel.jsx";
import emoji from "../assets/emoji.js";
export default function DeckCard({ deck, count, onEdit, onQuiz }) {
  return (
    <Panel className="p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-[13px] bg-[#fff2d2] text-lg">
          {emoji.decks}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-[11px] font-bold">{deck.title}</h3>

          <p className="mb-0 mt-1 text-[9px] text-[#77749a]">
            {count} cards · {deck.subject || "Shared deck"}
          </p>
        </div>

        {deck.subject && (
          <span className="rounded-full bg-[#eeeaff] px-2 py-1 text-[8px] text-[#5b4bdb]">
            {deck.subject}
          </span>
        )}
      </div>

      <p className="mb-2 mt-0 line-clamp-1 text-[9px] text-[#77749a]">
        {deck.description || "Study together with this shared deck."}
      </p>
      <div className="mb-3 h-1.5 rounded-full bg-[#ebe8ff]">

        <div
          className="h-1.5 rounded-full bg-[#25b77b]"
          style={{ width: count ? "100%" : "0%" }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onEdit}
          className="rounded-[9px] bg-[#f4f2ff] py-2 text-[9px] font-medium text-[#4a476b] hover:bg-[#ebe8ff]"
        >
          Edit cards
        </button>

        <button
          onClick={onQuiz}
          disabled={!count}
          className="rounded-[9px] bg-[#5b4bdb] py-2 text-[9px] font-semibold text-white disabled:opacity-40"
        >
          ▶ Create quiz
        </button>
      </div>
    </Panel>
  );
}
