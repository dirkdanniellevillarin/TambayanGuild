export default function Avatar({ name = "S", size = "size-9", imageUrl = "", equippedAvatarCode = "" }) {
  const initials = name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full
        bg-accent-soft font-semibold text-accent ${size} text-xs dark:bg-night-raised dark:text-night-text ${equippedAvatarCode === "avatar-scholar" ? "ring-2 ring-warning ring-offset-2 ring-offset-panel dark:ring-offset-night-panel" : equippedAvatarCode === "avatar-starlight" ? "ring-2 ring-accent ring-offset-2 ring-offset-panel dark:ring-offset-night-panel" : ""}`}
    >

      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`${name}'s avatar`}
          className="h-full w-full object-cover"
        />
      ) : (
        initials || "S"
      )}
    </span>
  );
}
