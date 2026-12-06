export default function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#e5e4eb] bg-white p-6 shadow-sm
        transition-transform duration-200 ease-out motion-safe:hover:-translate-y-0.5
        hover:shadow-md dark:border-[#39364a] dark:bg-[#242236]
        dark:text-[#f4f3fa] ${className}`}
    >
      {children}
    </section>
  );
}
