export default function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-line bg-panel p-5 shadow-sm
        dark:border-night-line dark:bg-night-panel dark:text-night-text ${className}`}
    >
      {children}
    </section>
  );
}
