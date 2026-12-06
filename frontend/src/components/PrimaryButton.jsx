export default function PrimaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className={`rounded-[10px] bg-[#5b4bdb] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#4e3fc2] disabled:cursor-not-allowed disabled:opacity-50 ${props.className || ""}`}
    >
      {children}
    </button>
  );
}
