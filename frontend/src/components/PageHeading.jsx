export default function PageHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>

        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-accent">
            {eyebrow}
          </p>
        )}
        <h2 className="m-0 font-display text-3xl font-normal leading-tight tracking-tight text-ink dark:text-night-text sm:text-4xl">
          {title}
        </h2>

        {subtitle && (
          <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-muted dark:text-night-muted">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
