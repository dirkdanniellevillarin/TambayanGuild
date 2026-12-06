export default function Meter({ value = 0, max = 100, tone = "bg-[#25b77b]" }) {
  const width = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#ebe8ff]">
      <div
        className={`h-full rounded-full ${tone}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
