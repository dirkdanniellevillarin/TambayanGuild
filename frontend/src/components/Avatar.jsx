export default function Avatar({ name = "S", size = "size-9", imageUrl = "" }) {
  const initials = name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full
        bg-[#eeeaff] font-bold text-[#5b4bdb] ${size} text-[10px]`}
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
