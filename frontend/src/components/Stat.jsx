export default function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-[#f8f7fd] p-2 text-[#211e3d] dark:bg-[#302d43] dark:text-[#f4f3fa]">
      <b className="block text-[12px]">{value}</b>
      <span className="text-[8px] text-[#77749a] dark:text-[#c4c1d4]">{label}</span>
    </div>
  );
}
