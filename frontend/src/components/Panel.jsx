export default function Panel({ children, className = "" }) {
  return (
    <section
      className={`app-panel rounded-[18px] border border-[#e9e6f4] bg-white p-5 ${className}`}
    >
      {children}
    </section>
  );
}
