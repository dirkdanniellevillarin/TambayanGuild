export default function Loading({ label = "Loading…" }) {
  return (
    <p className="rounded-xl border border-line bg-panel px-4 py-6 text-center text-sm text-muted dark:border-night-line dark:bg-night-panel dark:text-night-muted">
      {label}
    </p>
  );
}
