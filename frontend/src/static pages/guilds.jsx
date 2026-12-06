import { useState } from "react";

const members = [
  ["Alex (You)", "Leader", "1,860 XP"],
  ["Mika", "Officer", "2,340 XP"],
  ["Jun", "Member", "1,980 XP"],
  ["Ana", "Member", "1,540 XP"],
];

export default function GuildsPage() {
  const [inviteCode, setInviteCode] = useState("");
  const [notice, setNotice] = useState("");
  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          onClick={() => setNotice("Guild creation preview is static.")}
          className="rounded-[10px] bg-[#5b4bdb] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#4e3fc2]"
        >
          ＋ Create guild
        </button>
      </div>
      {notice && <p className="m-0 text-xs text-[#5b4bdb]">{notice}</p>}
      <section className="grid gap-4 xl:grid-cols-3">
        <GuildCard
          icon="🏰"
          title="CSIT Study Squad"
          members="8 members · Leader"
          rank="Rank #2"
          invite="TAMB-4F7K"
        />
        <GuildCard
          icon="📐"
          title="Calculus Crew"
          members="5 members · Member"
          rank="Rank #4"
          invite="TAMB-9QX2"
        />
        <div className="rounded-[18px] bg-white p-5">
          <h3 className="mb-4 mt-0 text-[14px] font-bold">Join a guild</h3>
          <label
            className="mb-2 block text-[11px] text-[#5b587d]"
            htmlFor="invite-code"
          >
            Invite code
          </label>
          <input
            id="invite-code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="TAMB-XXXX"
            className="mb-3 h-10 w-full rounded-[10px] border border-[#dedaf8] px-3 text-[11px] outline-none placeholder:text-[#aaa6ca] focus:border-[#5b4bdb]"
          />
          <button
            onClick={() =>
              setNotice(
                inviteCode
                  ? `Preview: joining with ${inviteCode.toUpperCase()}`
                  : "Enter an invite code to continue.",
              )
            }
            className="h-10 w-full rounded-[10px] border border-[#5b4bdb] text-[11px] font-semibold text-[#5b4bdb] hover:bg-[#f8f6ff]"
          >
            Join guild
          </button>
        </div>
      </section>
      <section className="rounded-[18px] bg-white p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="m-0 text-[13px] font-bold">
            Members · CSIT Study Squad
          </h3>
          <button
            onClick={() => setNotice("Role management preview is static.")}
            className="text-[10px] font-medium text-[#5b4bdb]"
          >
            Manage roles
          </button>
        </div>
        {members.map(([name, role, xp]) => (
          <div
            key={name}
            className="flex min-h-[44px] items-center gap-3 border-b border-[#f3f1fb] last:border-0"
          >
            <span className="grid size-8 place-items-center rounded-full bg-[#f0edff] text-sm">
              🙂
            </span>
            <span className="flex-1 text-[11px] font-medium">{name}</span>
            <span
              className={`rounded-full px-2.5 py-1 text-[9px] ${role === "Leader" ? "bg-[#fff3d4] text-[#b47700]" : role === "Officer" ? "bg-[#eeeaff] text-[#5b4bdb]" : "bg-[#f1f0f7] text-[#77749a]"}`}
            >
              {role}
            </span>
            <span className="w-[62px] text-right text-[10px] text-[#5c587c]">
              {xp}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}

function GuildCard({ icon, title, members, rank, invite }) {
  return (
    <article className="rounded-[18px] bg-white p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-[#f0edff] text-xl">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[13px] font-bold leading-tight">{title}</h3>
          <p className="mb-0 mt-1 text-[10px] text-[#77749a]">{members}</p>
        </div>
        <span className="rounded-full bg-[#fff3d4] px-2 py-1 text-[9px] font-semibold text-[#b47700]">
          {rank}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-[#f6f5ff] px-3 py-2 text-[10px]">
        <span className="text-[#77749a]">Invite code</span>
        <b>{invite}</b>
      </div>
      <button className="mt-3 text-[11px] font-semibold text-[#5b4bdb]">
        Open guild →
      </button>
    </article>
  );
}
