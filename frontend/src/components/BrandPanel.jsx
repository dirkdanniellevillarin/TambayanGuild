import emoji from "../assets/emoji.js";
import logo from "../assets/Logo.png";

export default function BrandPanel() {
  return (
    <aside className="flex items-center bg-[#5b48df] px-[22px] py-7 text-white md:px-[clamp(32px,5vw,80px)] md:py-14">
      <div className="mx-auto w-full max-w-[465px]">
        <div
          className="mb-[14px] grid size-10 place-items-center rounded-full bg-white/20 text-xl md:mb-[22px] md:size-[46px]"
          aria-hidden="true"
        >
          <img
            src={logo}
            alt="Tambayan Guild logo"
            className="size-8 rounded-[10px] object-contain"
          />
        </div>
        <h1 className="mb-3 text-[clamp(27px,7vw,35px)] font-extrabold leading-[1.13] tracking-[-1.1px] md:text-[clamp(30px,3vw,42px)]">
          Study together.
          <br />
          Level up together.
        </h1>
        <p className="mb-[15px] max-w-[440px] text-[13px] leading-[1.6] text-[#e5e1ff] md:mb-[23px] md:text-sm">
          Tambayan Guild turns group study into a team campaign with shared
          decks, live trivia, and daily quests.
        </p>
        <ul className="grid list-none gap-2 p-0 text-xs text-[#f5f3ff] md:gap-[13px] md:text-sm">
          <li className="flex items-center gap-[10px]">
            <span aria-hidden="true">{emoji.guilds}</span> Shared flashcard
            decks
          </li>
          <li className="flex items-center gap-[10px]">
            <span aria-hidden="true">{emoji.quiz}</span> Real-time multiplayer
            trivia
          </li>
          <li className="flex items-center gap-[10px]">
            <span aria-hidden="true">{emoji.fire}</span> Daily quests, XP &amp;
            leaderboards
          </li>
        </ul>
      </div>
    </aside>
  );
}
