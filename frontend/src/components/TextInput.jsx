export default function TextInput({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`h-10 w-full rounded-[10px] border border-[#dedaf8] bg-white px-3
        text-[11px] text-[#272440] outline-none placeholder:text-[#aaa6ca]
        focus:border-[#7a6ce0] focus:ring-2 focus:ring-[#5b4bdb]/10 ${className}`}
    />
  );
}
