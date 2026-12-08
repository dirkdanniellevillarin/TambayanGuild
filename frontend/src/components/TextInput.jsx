export default function TextInput({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`h-11 w-full rounded-xl border border-line bg-panel px-3.5
        text-sm text-ink outline-none placeholder:text-muted transition-colors
        focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line
        dark:bg-night-raised dark:text-night-text ${className}`}
    />
  );
}
