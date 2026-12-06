export default function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-[#f8f7fd] p-2">
      <b className="block text-[12px]">{value}</b>
      <span className="text-[8px] text-[#77749a]">{label}</span>
    </div>
  );
}
