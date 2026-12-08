export default function PrimaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className={`rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white
        transition duration-200 ease-out motion-safe:hover:-translate-y-0.5
        hover:bg-accent-hover hover:shadow-md disabled:cursor-not-allowed
        disabled:opacity-50 ${props.className || ""}`}
    >
      {children}
    </button>
  );
}
