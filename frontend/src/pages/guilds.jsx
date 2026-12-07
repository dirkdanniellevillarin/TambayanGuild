import { useEffect, useState } from "react";
import { api, apiPost } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TextInput from "../components/TextInput.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Avatar from "../components/Avatar.jsx";
export default function GuildsPage({ user }) {
  const [guilds, setGuilds] = useState([]);
  const [selectedGuildId, setSelected] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [form, setForm] = useState({ name: "", description: "" });
  async function loadGuilds(chooseFirst = false) {
    setLoading(true);
    setError("");
    try {
      const guildRows = await api("/api/guilds");
      setGuilds(guildRows || []);
      if (chooseFirst && guildRows?.length) setSelected(guildRows[0].id);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadGuilds(true);
  }, []);
  useEffect(() => {
    if (!selectedGuildId) {
      setMembers([]);
      return;
    }
    let isMounted = true;
    api(`/api/guild-members/getMembersByGuild/${selectedGuildId}`)
      .then((guildRows) => {
        if (isMounted) setMembers(guildRows || []);
      })
      .catch((error) => {
        if (isMounted) setError(error.message);
      });
    return () => {
      isMounted = false;
    };
  }, [selectedGuildId]);
  async function createGuild(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await apiPost("/api/guilds", {
        name: form.name,
        description: form.description,
        owner: { id: user.id },
      });
      setForm({ name: "", description: "" });
      setNotice("Guild created.");
      await loadGuilds(true);
    } catch (error) {
      setError(error.message);
    }
  }
  async function joinGuild(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const joinedGuild = await apiPost("/api/guilds/join", { inviteCode });
      setInviteCode("");
      setNotice("You joined the guild.");
      await loadGuilds();
      setSelected(joinedGuild.guildId);
      window.dispatchEvent(
        new CustomEvent("app:guild-joined", {
          detail: { guildId: joinedGuild.guildId },
        }),
      );
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="YOUR COMMUNITIES"
        title="My guilds"
        subtitle="Study groups you lead or belong to"
      />
      <ErrorBanner error={error} />

      {notice && <p className="mb-4 text-[11px] text-emerald-700">{notice}</p>}

      {loading ? (
        <Loading label="Loading your guilds…" />
      ) : (
        <>
          <div className="mb-5 grid gap-4 xl:grid-cols-3">
            {guilds.map((guild) => (
              <Panel key={guild.id} className="p-4">
                <div className="flex items-center gap-3">

                  <span className="grid size-11 place-items-center rounded-[13px] bg-[#eeeaff] text-sm font-bold text-[#5b4bdb]">
                    {guild.name?.slice(0, 1).toUpperCase() || "G"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 text-[12px] font-bold">{guild.name}</h3>

                    <p className="mb-0 mt-1 line-clamp-2 text-[9px] text-[#77749a]">
                      {guild.description || "A guild for studying together."}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg bg-[#f6f5ff] px-3 py-2 text-[9px]">
                  <span className="text-[#77749a]">Invite code</span>
                  <b className="text-[#272440]">
                    {guild.inviteCode || "Not available"}
                  </b>
                </div>

                <button
                  onClick={() => setSelected(guild.id)}
                  className={`mt-3 text-[10px] font-semibold ${selectedGuildId === guild.id ? "text-[#2aa977]" : "text-[#5b4bdb]"}`}
                >

                  {selectedGuildId === guild.id
                    ? "Viewing members ✓"
                    : "View members →"}
                </button>
              </Panel>
            ))}

            {!guilds.length && (
              <Panel className="flex min-h-32 items-center justify-center text-center text-[11px] text-[#77749a] xl:col-span-2">
                You haven’t joined a guild yet. Create one or use an invite
                code.
              </Panel>
            )}
            <Panel>
              <h3 className="mb-3 mt-0 text-[13px] font-bold">
                Create a guild
              </h3>
              <form onSubmit={createGuild} className="space-y-2">
                <TextInput
                  required
                  maxLength={100}
                  placeholder="Guild name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
                <TextInput
                  placeholder="Short description"
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
                <PrimaryButton type="submit" className="w-full">
                  ＋ Create guild
                </PrimaryButton>
              </form>
              <form
                onSubmit={joinGuild}
                className="mt-4 border-t border-[#f1eef9] pt-4"
              >
                <h4 className="mb-2 mt-0 text-[11px] font-semibold">
                  Join with an invite code
                </h4>
                <div className="flex gap-2">
                  <TextInput
                    required
                    placeholder="TAMB-XXXX"
                    value={inviteCode}
                    onChange={(event) => setInviteCode(event.target.value)}
                  />
                  <PrimaryButton type="submit">Join</PrimaryButton>
                </div>
              </form>
            </Panel>
          </div>

          {selectedGuildId && (
            <Panel>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="m-0 text-[12px] font-bold">

                  Members · {guilds.find((g) => g.id === selectedGuildId)?.name || "Guild"}
                </h3>
                <span className="text-[9px] text-[#77749a]">
                  {members.length} members
                </span>
              </div>
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex min-h-11 items-center gap-3 border-b border-[#f4f2fa] last:border-0"
                >

                  <Avatar name={member.username || "Member"} />
                  <b className="flex-1 text-[10px] font-medium">
                    {member.username || "Member"}

                    {member.userId === user.id ? " (You)" : ""}
                  </b>
                  <span className="rounded-full bg-[#eeeaff] px-2.5 py-1 text-[9px] text-[#5b4bdb]">
                    {member.role}
                  </span>
                  <span className="w-20 text-right text-[9px] text-[#77749a]">

                    {member.currentStreak || 0} day streak
                  </span>
                </div>
              ))}
            </Panel>
          )}
        </>
      )}
    </>
  );
}
