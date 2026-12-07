export default function PageHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>

        {eyebrow && (
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-[#5b4bdb] dark:text-[#a99cff]">
            {eyebrow}
          </p>
        )}
        <h2 className="m-0 text-[25px] font-bold tracking-[-.5px] text-[#211e3d] dark:text-[#f4f3fa]">
          {title}
        </h2>

        {subtitle && (
          <p className="mb-0 mt-1.5 text-[12px] text-[#77749a] dark:text-[#c4c1d4]">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
