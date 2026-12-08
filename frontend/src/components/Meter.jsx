export default function Meter({ value = 0, max = 100, tone = "bg-success" }) {
  const width = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-accent-soft dark:bg-night-raised">
      <div
        className={`h-full rounded-full ${tone}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
