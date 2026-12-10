import Panel from "./Panel.jsx";

export default function DeckCard({ deck, count, onDelete, onEdit, onQuiz }) {
  return (
    <Panel className="p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-warning-soft text-xs font-bold uppercase tracking-wide text-warning">
          Deck
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-base font-semibold">{deck.title}</h3>
          <p className="mb-0 mt-1 text-xs text-muted">
            {count} cards · {deck.subject || "Shared deck"}
          </p>
        </div>
        {deck.subject && (
          <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            {deck.subject}
          </span>
        )}
      </div>

      <p className="mb-4 mt-0 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
        {deck.description || "Study together with this shared deck."}
      </p>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-accent-soft">
        <div className="h-full rounded-full bg-success" style={{ width: count ? "100%" : "0%" }} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="rounded-xl bg-panel-soft px-3 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-accent-soft dark:bg-night-raised dark:text-night-text"
        >
          Edit cards
        </button>
        <button
          type="button"
          onClick={onQuiz}
          disabled={!count}
          className="rounded-xl bg-accent px-3 py-2.5 text-sm font-semibold text-white transition duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
        >
          Create quiz
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded-xl border border-rose-300 bg-transparent px-3 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 active:bg-rose-100 dark:border-rose-900 dark:hover:bg-rose-950/40 dark:active:bg-rose-950"
        >
          Delete
        </button>
      </div>
    </Panel>
  );
}
