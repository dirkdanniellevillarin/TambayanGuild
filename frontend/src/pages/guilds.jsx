import { useEffect, useState } from "react";
import { api, apiDelete, apiPost, apiPut } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TextInput from "../components/TextInput.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import Avatar from "../components/Avatar.jsx";
import useAutoRefresh from "../hooks/useAutoRefresh.js";
export default function GuildsPage({ user }) {
  const [guilds, setGuilds] = useState([]);
  const [availableGuilds, setAvailableGuilds] = useState([]);
  const [pendingApplications, setPendingApplications] = useState([]);
  const [applyingGuildId, setApplyingGuildId] = useState(null);
  const [reviewingApplicationId, setReviewingApplicationId] = useState(null);
  const [selectedGuildId, setSelected] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [discoverError, setDiscoverError] = useState("");
  const [notice, setNotice] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [visibilityBusyGuildId, setVisibilityBusyGuildId] = useState(null);
  const [inviteCode, setInviteCode] = useState("");
  const [form, setForm] = useState({ name: "", description: "" });
  async function loadGuilds(chooseFirst = false, showLoading = true) {
    if (showLoading) setLoading(true);
    setError("");
    setDiscoverError("");
    try {
      const guildRows = await api("/api/guilds");
      setGuilds(guildRows || []);
      if (chooseFirst && guildRows?.length) setSelected(guildRows[0].id);

      try {
        const discoverRows = await api("/api/guilds/discover");
        setAvailableGuilds(discoverRows || []);
      } catch (discoverError) {
        setAvailableGuilds([]);
        setDiscoverError(
          discoverError.status === 400 || discoverError.status === 404
            ? "Public guild search needs the latest backend. Redeploy the latest app version on Render."
            : "Could not load public guilds. Please try again.",
        );
      }
    } catch (error) {
      setError(error.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }
  useEffect(() => {
    loadGuilds(true);
  }, []);
  useAutoRefresh(() => loadGuilds(false, false), 10000);
  useEffect(() => {
    if (!selectedGuildId) {
      setMembers([]);
      return;
    }
    let isMounted = true;
    let refreshTimer;

    async function refreshMembers() {
      try {
        const guildRows = await api(
          `/api/guild-members/getMembersByGuild/${selectedGuildId}`,
        );
        if (isMounted) setMembers(guildRows || []);
      } catch (error) {
        if (isMounted) setError(error.message);
      } finally {
        if (isMounted) refreshTimer = setTimeout(refreshMembers, 5000);
      }
    }

    refreshMembers();
    return () => {
      isMounted = false;
      clearTimeout(refreshTimer);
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
      await apiPost("/api/guilds/join", { inviteCode });
      setInviteCode("");
      setNotice("Application sent. The guild leader must approve it before you can join.");
      await loadGuilds();
    } catch (error) {
      setError(error.message);
    }
  }

  async function applyToGuild(guildId) {
    setApplyingGuildId(guildId);
    setError("");
    setNotice("");
    try {
      await apiPost(`/api/guilds/${guildId}/applications`, {});
      setNotice("Application sent. You can join after the guild leader approves it.");
      await loadGuilds();
    } catch (error) {
      setError(error.message);
    } finally {
      setApplyingGuildId(null);
    }
  }

  async function reviewGuildApplication(applicationId, decision) {
    setReviewingApplicationId(applicationId);
    setError("");
    setNotice("");
    try {
      await apiPut(
        `/api/guilds/${selectedGuildId}/applications/${applicationId}`,
        { decision },
      );
      const [updatedMembers, updatedApplications] = await Promise.all([
        api(`/api/guild-members/getMembersByGuild/${selectedGuildId}`),
        api(`/api/guilds/${selectedGuildId}/applications`),
      ]);
      setMembers(updatedMembers || []);
      setPendingApplications(updatedApplications || []);
      setNotice(decision === "APPROVE" ? "Applicant approved and added as an officer." : "Application declined.");
      await loadGuilds();
    } catch (error) {
      setError(error.message);
    } finally {
      setReviewingApplicationId(null);
    }
  }
  async function updateMemberRole(memberId, role) {
    setError("");
    setNotice("");
    try {
      await apiPut(`/api/guild-members/putMemberRole?id=${memberId}`, { role });
      const updatedMembers = await api(
        `/api/guild-members/getMembersByGuild/${selectedGuildId}`,
      );
      setMembers(updatedMembers || []);
      setNotice("Member role updated.");
    } catch (error) {
      setError(error.message);
    }
  }

  async function removeMember(member, leaving = false) {
    const willDeleteGuild = leaving && member.role === "LEADER" && members.length === 1;
    const action = willDeleteGuild
      ? "You are the only member. Leaving will permanently delete this guild and its decks, flashcards, quiz results, and chat history. Continue?"
      : `Are you sure you want to ${leaving ? "leave this guild" : `remove ${member.username}`}?`;
    if (!window.confirm(action)) return;
    setError("");
    setNotice("");
    try {
      await apiDelete(`/api/guild-members/deleteGuildMember/${member.id}`);
      if (leaving) {
        setSelected(null);
        setMembers([]);
        await loadGuilds();
        setNotice(willDeleteGuild ? "You left and the empty guild was deleted." : "You left the guild.");
      } else {
        setMembers((current) => current.filter((row) => row.id !== member.id));
        setNotice(`${member.username} was removed from the guild.`);
      }
    } catch (error) {
      setError(error.message);
    }
  }

  async function changeGuildImage(guild, file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file, such as JPG or PNG.");
      return;
    }
    setError("");
    setNotice("");
    setImageBusy(true);
    try {
      const guildImageUrl = await makeSmallGuildImage(file);
      const updated = await apiPut(`/api/guilds/${guild.id}`, {
        name: guild.name,
        description: guild.description || "",
        guildImageUrl,
      });
      setGuilds((current) => current.map((row) => row.id === updated.id ? updated : row));
      setNotice("Guild photo updated.");
    } catch (error) {
      setError(error.message);
    } finally {
      setImageBusy(false);
    }
  }

  async function changeGuildVisibility(guild) {
    setError("");
    setNotice("");
    setVisibilityBusyGuildId(guild.id);
    try {
      const updatedGuild = await apiPut(`/api/guilds/${guild.id}/visibility`, {
        isPublic: guild.isPublic === false,
      });
      setGuilds((current) =>
        current.map((row) => row.id === updatedGuild.id ? updatedGuild : row),
      );
      setNotice(
        `${guild.name} is now ${updatedGuild.isPublic ? "public" : "private"}.`,
      );
      await loadGuilds();
    } catch (error) {
      setError(
        error.status === 404
          ? "Guild visibility needs the latest backend. Redeploy the latest app version on Render."
          : error.message,
      );
    } finally {
      setVisibilityBusyGuildId(null);
    }
  }

  const currentMember = members.find((member) => String(member.userId) === String(user.id));
  const canManageRoles = currentMember?.role === "LEADER";

  useEffect(() => {
    if (!selectedGuildId || !canManageRoles) return;
    let isMounted = true;
    let refreshTimer;

    async function refreshApplications() {
      try {
        const rows = await api(`/api/guilds/${selectedGuildId}/applications`);
        if (isMounted) setPendingApplications(rows || []);
      } catch (error) {
        if (isMounted) setError(error.message);
      } finally {
        if (isMounted) refreshTimer = setTimeout(refreshApplications, 5000);
      }
    }

    refreshApplications();
    return () => {
      isMounted = false;
      clearTimeout(refreshTimer);
    };
  }, [selectedGuildId, canManageRoles]);

  return (
    <>
      <PageHeading
        eyebrow="YOUR COMMUNITIES"
        title="My guilds"
        subtitle="Study groups you lead or belong to"
      />
      <ErrorBanner error={error} />

      {notice && <p className="mb-4 text-sm text-emerald-700">{notice}</p>}

      {loading ? (
        <Loading label="Loading your guilds…" />
      ) : (
        <>
          <div className="mb-5 grid gap-4 xl:grid-cols-3">
            {guilds.map((guild) => (
              <Panel key={guild.id} className="p-4">
                <div className="flex items-center gap-3">

                  <label
                    title={selectedGuildId === guild.id && canManageRoles ? "Change guild photo" : undefined}
                    className={`relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-[13px] bg-accent-soft text-sm font-bold text-accent ${selectedGuildId === guild.id && canManageRoles ? "cursor-pointer" : ""}`}
                  >
                    {guild.guildImageUrl ? (
                      <img src={guild.guildImageUrl} alt={`${guild.name} profile`} className="size-full object-cover" />
                    ) : (
                      guild.name?.slice(0, 1).toUpperCase() || "G"
                    )}
                    {selectedGuildId === guild.id && canManageRoles && (
                      <>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={imageBusy}
                          className="sr-only"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            changeGuildImage(guild, file);
                          }}
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-black/65 py-0.5 text-center text-[9px] font-medium text-white">
                          {imageBusy ? "Saving" : "Change"}
                        </span>
                      </>
                    )}
                  </label>
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 text-sm font-bold">{guild.name}</h3>

                    <p className="mb-0 mt-1 line-clamp-2 text-xs text-muted">
                      {guild.description || "A guild for studying together."}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg bg-panel-soft px-3 py-2 text-xs">
                  <span className="text-muted">Invite code</span>
                  <b className="text-ink">
                    {guild.inviteCode || "Not available"}
                  </b>
                </div>
                <p className="mb-0 mt-2 text-xs text-muted">
                  {guild.currentStreak || 0} day guild streak · best {guild.bestStreak || 0}
                </p>

                <button
                  onClick={() => {
                    setSelected(guild.id);
                    setMembers([]);
                  }}
                  className={`mt-3 text-xs font-semibold ${selectedGuildId === guild.id ? "text-success" : "text-accent"}`}
                >

                  {selectedGuildId === guild.id
                    ? "Viewing members ✓"
                    : "View members →"}
                </button>
                {selectedGuildId === guild.id && canManageRoles && (
                  <button
                    type="button"
                    disabled={visibilityBusyGuildId === guild.id}
                    onClick={() => changeGuildVisibility(guild)}
                    className="ml-4 text-xs font-semibold text-accent hover:underline disabled:opacity-50"
                  >
                    {visibilityBusyGuildId === guild.id
                      ? "Saving..."
                      : guild.isPublic === false
                        ? "Make guild public"
                        : "Make guild private"}
                  </button>
                )}
              </Panel>
            ))}

            {!guilds.length && (
              <Panel className="min-h-80 xl:col-span-2">
                <div className="mb-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-accent">
                    Find a study group
                  </p>
                  <h3 className="m-0 text-base font-semibold">Public guilds</h3>
                  <p className="mb-0 mt-1 text-xs text-muted">
                    Apply to a guild and wait for its leader to approve your request.
                  </p>
                </div>
                <div className="grid max-h-56 gap-3 overflow-y-auto md:grid-cols-2">
                  {discoverError && (
                    <div className="text-center text-sm text-muted md:col-span-2">
                      <p className="mb-2">{discoverError}</p>
                      <button type="button" onClick={() => loadGuilds()} className="font-semibold text-accent hover:underline">
                        Try again
                      </button>
                    </div>
                  )}
                  {availableGuilds
                    .filter(() => !discoverError)
                    .filter((guild) => guild.applicationStatus !== "MEMBER")
                    .map((guild) => (
                      <div
                        key={guild.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3 dark:border-night-line"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {guild.guildImageUrl ? (
                            <img src={guild.guildImageUrl} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                          ) : (
                            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft font-semibold text-accent">
                              {guild.name?.slice(0, 1).toUpperCase() || "G"}
                            </span>
                          )}
                          <div className="min-w-0">
                            <h4 className="m-0 truncate text-sm font-semibold">{guild.name}</h4>
                            <p className="mb-0 mt-1 line-clamp-2 text-xs text-muted">
                              {guild.description || "A study group for classmates."}
                            </p>
                            <p className="mb-0 mt-1 text-xs text-muted">
                              {guild.memberCount} {guild.memberCount === 1 ? "member" : "members"}
                            </p>
                          </div>
                        </div>
                        {guild.applicationStatus === "PENDING" ? (
                          <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
                            Waiting for approval
                          </span>
                        ) : (
                          <PrimaryButton
                            type="button"
                            disabled={applyingGuildId === guild.id}
                            onClick={() => applyToGuild(guild.id)}
                            className="px-3 py-2 text-xs"
                          >
                            {applyingGuildId === guild.id
                              ? "Sending…"
                              : guild.applicationStatus === "REJECTED"
                                ? "Apply again"
                                : "Apply to join"}
                          </PrimaryButton>
                        )}
                      </div>
                    ))}
                  {!discoverError && !availableGuilds.some((guild) => guild.applicationStatus !== "MEMBER") && (
                    <p className="m-0 self-center text-center text-sm text-muted md:col-span-2">
                      No public guilds are available right now.
                    </p>
                  )}
                </div>
              </Panel>
            )}
            <Panel>
              <h3 className="mb-3 mt-0 text-sm font-bold">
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
                className="mt-4 border-t border-line pt-4"
              >
                <h4 className="mb-2 mt-0 text-sm font-semibold">
                  Apply using an invite code
                </h4>
                <div className="flex gap-2">
                  <TextInput
                    required
                    placeholder="TAMB-XXXX"
                    value={inviteCode}
                    onChange={(event) => setInviteCode(event.target.value)}
                  />
                  <PrimaryButton type="submit">Send application</PrimaryButton>
                </div>
              </form>
            </Panel>
          </div>

          {guilds.length > 0 && (
          <Panel className="mb-5">
            <div className="mb-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-accent">
                Find a study group
              </p>
              <h3 className="m-0 text-base font-semibold">Guilds you can join</h3>
              <p className="mb-0 mt-1 text-xs text-muted">
                Send an application and wait for the guild leader to review it.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {discoverError && (
                <div className="text-sm text-muted md:col-span-2">
                  <p className="mb-2">{discoverError}</p>
                  <button type="button" onClick={() => loadGuilds()} className="font-semibold text-accent hover:underline">
                    Try again
                  </button>
                </div>
              )}
              {availableGuilds
                .filter(() => !discoverError)
                .filter((guild) => guild.applicationStatus !== "MEMBER")
                .map((guild) => (
                  <div
                    key={guild.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3 dark:border-night-line"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {guild.guildImageUrl ? (
                        <img
                          src={guild.guildImageUrl}
                          alt=""
                          className="size-10 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft font-semibold text-accent">
                          {guild.name?.slice(0, 1).toUpperCase() || "G"}
                        </span>
                      )}
                      <div className="min-w-0">
                        <h4 className="m-0 truncate text-sm font-semibold">{guild.name}</h4>
                        <p className="mb-0 mt-1 line-clamp-2 text-xs text-muted">
                          {guild.description || "A study group for classmates."}
                        </p>
                        <p className="mb-0 mt-1 text-xs text-muted">
                          {guild.memberCount} {guild.memberCount === 1 ? "member" : "members"}
                        </p>
                      </div>
                    </div>
                    {guild.applicationStatus === "PENDING" ? (
                      <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
                        Waiting for approval
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        {guild.applicationStatus === "REJECTED" && (
                          <span className="text-xs text-muted">Previously declined</span>
                        )}
                        <PrimaryButton
                          type="button"
                          disabled={applyingGuildId === guild.id}
                          onClick={() => applyToGuild(guild.id)}
                          className="px-3 py-2 text-xs"
                        >
                          {applyingGuildId === guild.id
                            ? "Sending…"
                            : guild.applicationStatus === "REJECTED"
                              ? "Apply again"
                              : "Apply to join"}
                        </PrimaryButton>
                      </div>
                    )}
                  </div>
                ))}
              {!discoverError && !availableGuilds.some((guild) => guild.applicationStatus !== "MEMBER") && (
                <p className="m-0 text-sm text-muted md:col-span-2">
                  No public guilds are available right now.
                </p>
              )}
            </div>
          </Panel>
          )}

          {selectedGuildId && canManageRoles && (
            <Panel className="mb-4">
              <div className="mb-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-accent">
                  Leader review
                </p>
                <h3 className="m-0 text-sm font-bold">Join applications</h3>
              </div>
              {pendingApplications.length ? (
                pendingApplications.map((application) => (
                  <div
                    key={application.id}
                    className="flex flex-wrap items-center gap-3 border-t border-line py-3 first:border-0 dark:border-night-line"
                  >
                    <Avatar name={application.username || "Student"} imageUrl={application.avatarUrl} />
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-sm">{application.username || "Student"}</b>
                      <span className="text-xs text-muted">Requested to join this guild</span>
                    </div>
                    <button
                      type="button"
                      disabled={reviewingApplicationId === application.id}
                      onClick={() => reviewGuildApplication(application.id, "REJECT")}
                      className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-soft hover:bg-accent-soft disabled:opacity-50 dark:border-night-line dark:text-night-text"
                    >
                      Decline
                    </button>
                    <PrimaryButton
                      type="button"
                      disabled={reviewingApplicationId === application.id}
                      onClick={() => reviewGuildApplication(application.id, "APPROVE")}
                      className="px-3 py-2 text-xs"
                    >
                      Approve
                    </PrimaryButton>
                  </div>
                ))
              ) : (
                <p className="mb-0 text-xs text-muted">There are no pending applications.</p>
              )}
            </Panel>
          )}

          {selectedGuildId && (
            <Panel>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="m-0 text-sm font-bold">

                  Members · {guilds.find((g) => g.id === selectedGuildId)?.name || "Guild"}
                </h3>
                <span className="text-xs text-muted">
                  {members.length} members
                </span>
              </div>
              {currentMember && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel-soft px-3 py-2 dark:bg-night-raised">
                  <p className="m-0 text-xs text-muted">
                    {canManageRoles && members.length === 1
                      ? "You are the only member. Leaving will delete this guild and its content."
                      : canManageRoles
                        ? "Choose another member as Leader before you leave."
                      : "You can leave this guild at any time."}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeMember(currentMember, true)}
                    disabled={canManageRoles && members.length > 1 && !members.some((member) => member.role === "LEADER" && String(member.userId) !== String(user.id))}
                    className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-soft disabled:cursor-not-allowed disabled:opacity-50 dark:border-night-line dark:text-night-text"
                  >
                    Leave guild
                  </button>
                </div>
              )}
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex min-h-11 items-center gap-3 border-b border-line last:border-0"
                >

                  <Avatar name={member.username || "Member"} />
                  <b className="flex-1 text-xs font-medium">
                    {member.username || "Member"}

                    {String(member.userId) === String(user.id) ? " (You)" : ""}
                  </b>
                  <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs text-accent">
                    {member.role === "LEADER" ? "Leader" : "Officer"}
                  </span>
                  {canManageRoles && String(member.userId) !== String(user.id) && (
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Change ${member.username}'s role`}
                        value={member.role === "LEADER" ? "LEADER" : "OFFICER"}
                        onChange={(event) => updateMemberRole(member.id, event.target.value)}
                        className="h-9 rounded-lg border border-line bg-panel px-2 text-xs text-ink dark:border-night-line dark:bg-night-raised dark:text-night-text"
                      >
                        <option value="OFFICER">Officer</option>
                        <option value="LEADER">Leader</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeMember(member)}
                        className="rounded-lg px-2 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        Kick
                      </button>
                    </div>
                  )}
                  <span className="w-20 text-right text-xs text-muted">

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

function makeSmallGuildImage(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 5_000_000) {
      reject(new Error("Choose an image smaller than 5 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("That photo could not be opened."));
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Could not prepare that photo."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.65));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
