import { useEffect, useState } from "react";
import Panel from "./Panel.jsx";
import TextInput from "./TextInput.jsx";
export default function EditableCard({ card, index, onSave, onDelete }) {
  const [question, setQuestion] = useState(card.question || "");
  const [answer, setAnswer] = useState(card.answer || "");
  useEffect(() => {
    setQuestion(card.question || "");
    setAnswer(card.answer || "");
  }, [card]);

  return (
    <Panel className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-muted">
          Card {index + 1}
        </span>
        <button
          onClick={() => onDelete(card)}
          className="text-xs text-rose-600"
        >
          Delete
        </button>
      </div>
      <label className="mb-1 block text-xs font-semibold">Question</label>
      <TextInput
        className="mb-3"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
      />
      <label className="mb-1 block text-xs font-semibold">Answer</label>
      <TextInput
        className="mb-3"
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
      />
      <button
        onClick={() => onSave(card, { question, answer })}
        className="rounded-[10px] bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
      >
        Save card
      </button>
    </Panel>
  );
}
