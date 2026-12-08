export default function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-line bg-panel-soft px-3 py-4 text-center text-ink dark:border-night-line dark:bg-night-raised dark:text-night-text">
      <b className="block text-xl font-semibold tabular-nums">{value}</b>
      <span className="mt-1 block text-xs text-muted dark:text-night-muted">{label}</span>
    </div>
  );
}
