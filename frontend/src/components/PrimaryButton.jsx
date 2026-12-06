export default function PrimaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className={`rounded-lg bg-[#5943e3] px-4 py-3 text-sm font-semibold text-white
        transition-transform duration-200 ease-out motion-safe:hover:-translate-y-0.5
        hover:shadow-md hover:bg-[#4532bd] disabled:cursor-not-allowed
        disabled:opacity-50 ${props.className || ""}`}
    >
      {children}
    </button>
  );
}
