export default function Loading({ label = "Loading…" }) {
  return (
    <p className="rounded-xl bg-white px-4 py-6 text-center text-[11px] text-[#77749a]">
      {label}
    </p>
  );
}
