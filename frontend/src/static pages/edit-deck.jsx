import { useState } from "react";

const initialCards = [
  [
    "What is a stack?",
    "A linear data structure that follows Last-In, First-Out (LIFO).",
  ],
  [
    "What is a queue?",
    "A linear data structure that follows First-In, First-Out (FIFO).",
  ],
  ["What is the time complexity of binary search?", "O(log n)"],
];

export default function DeckEditorPage({ deckName, onNavigate }) {
  const [cards, setCards] = useState(initialCards);
  const [notice, setNotice] = useState("");
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={() => onNavigate("decks")}
            className="mb-3 text-[11px] font-medium text-[#5b4bdb]"
          >
            ← Back to decks
          </button>
          <h1 className="m-0 text-[24px] font-bold">Edit Deck Cards</h1>
          <p className="mb-0 mt-1 text-[12px] text-[#77749a]">
            {deckName} · {cards.length} cards
          </p>
        </div>
        <button
          onClick={() => {
            setCards([...cards, ["New question", "Add an answer"]]);
            setNotice("A blank card was added to this preview.");
          }}
          className="rounded-[10px] bg-[#5b4bdb] px-4 py-2.5 text-[11px] font-semibold text-white"
        >
          ＋ Add card
        </button>
      </div>
      {notice && <p className="mb-3 text-[11px] text-[#5b4bdb]">{notice}</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        {cards.map(([question, answer], index) => (
          <article
            key={`${question}-${index}`}
            className="rounded-[16px] bg-white p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#9995b5]">
                Card {index + 1}
              </span>
              <button
                onClick={() => {
                  setCards(cards.filter((_, i) => i !== index));
                  setNotice("Card removed from this preview.");
                }}
                className="text-[10px] text-[#ce6370]"
              >
                Remove
              </button>
            </div>
            <label className="mb-1.5 block text-[10px] font-semibold text-[#4a476b]">
              Question
            </label>
            <textarea
              defaultValue={question}
              className="mb-3 min-h-[62px] w-full resize-y rounded-[10px] border border-[#dedaf8] p-3 text-[11px] outline-none focus:border-[#5b4bdb]"
            />
            <label className="mb-1.5 block text-[10px] font-semibold text-[#4a476b]">
              Answer
            </label>
            <textarea
              defaultValue={answer}
              className="min-h-[62px] w-full resize-y rounded-[10px] border border-[#dedaf8] p-3 text-[11px] outline-none focus:border-[#5b4bdb]"
            />
          </article>
        ))}
      </div>
      <button
        onClick={() =>
          setNotice("Your changes are only stored in this page preview.")
        }
        className="mt-5 rounded-[10px] bg-[#5b4bdb] px-6 py-3 text-[11px] font-semibold text-white"
      >
        Save changes
      </button>
    </>
  );
}
