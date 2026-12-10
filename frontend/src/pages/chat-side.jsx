import { useEffect, useRef, useState } from "react";
import { api, apiPost, apiDelete } from "../services/api.js";
import Avatar from "../components/Avatar.jsx";

function mergeMessages(current, updates) {
  const byId = new Map(current.map((message) => [message.id, message]));
  updates.forEach((message) => byId.set(message.id, message));
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export default function ChatSide({ user }) {
  const [guilds, setGuilds] = useState([]);
  const [guildMembers, setGuildMembers] = useState([]);
  const [guildId, setGuildId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [unsendingId, setUnsendingId] = useState(null);
  const [openMessageMenuId, setOpenMessageMenuId] = useState(null);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const latestMessage = useRef(null);
  const messageBox = useRef(null);
  useEffect(() => {
    const chatRequest = new AbortController();
    let isMounted = true;
    async function loadGuilds(selectedId = "") {
      if (document.visibilityState === "hidden") return;
      try {
        const rows = await api("/api/guilds", {
          signal: chatRequest.signal,
        });
        if (!isMounted) return;
        setGuilds(rows || []);
        setGuildId((currentId) => {
          if (selectedId && rows?.some((guild) => String(guild.id) === String(selectedId))) {
            return String(selectedId);
          }
          if (rows?.some((guild) => String(guild.id) === currentId)) {
            return currentId;
          }
          return rows?.length ? String(rows[0].id) : "";
        });
      } catch (error) {
        if (isMounted && error.name !== "AbortError") setError(error.message);
      }
    }
    function handleGuildJoined(event) {
      loadGuilds(event.detail?.guildId || "");
    }
    const refreshTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") loadGuilds();
    }, 10000);
    const refreshOnFocus = () => {
      if (document.visibilityState === "visible") loadGuilds();
    };
    loadGuilds();
    window.addEventListener("app:guild-joined", handleGuildJoined);
    window.addEventListener("focus", refreshOnFocus);
    window.addEventListener("online", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnFocus);
    return () => {
      isMounted = false;
      chatRequest.abort();
      window.clearInterval(refreshTimer);
      window.removeEventListener("app:guild-joined", handleGuildJoined);
      window.removeEventListener("focus", refreshOnFocus);
      window.removeEventListener("online", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnFocus);
    };
  }, []);
  useEffect(() => {
    if (!guildId) {
      setGuildMembers([]);
      return;
    }
    let isMounted = true;
    async function loadMembers() {
      if (document.visibilityState === "hidden") return;
      try {
        const members = await api(`/api/guild-members/getMembersByGuild/${guildId}`);
        if (isMounted) setGuildMembers(members || []);
      } catch (error) {
        if (isMounted) setError(error.message);
      }
    }
    const refreshTimer = window.setInterval(loadMembers, 5000);
    window.addEventListener("focus", loadMembers);
    window.addEventListener("online", loadMembers);
    document.addEventListener("visibilitychange", loadMembers);
    loadMembers();
    return () => {
      isMounted = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", loadMembers);
      window.removeEventListener("online", loadMembers);
      document.removeEventListener("visibilitychange", loadMembers);
    };
  }, [guildId]);
  useEffect(() => {
    if (!guildId) {
      setMessages([]);
      return;
    }
    let isMounted = true;
    let timer;
    const chatRequest = new AbortController();
    async function loadRecentMessages() {
      window.clearTimeout(timer);
      setLoadingHistory(true);
      try {
        const result = await api(`/api/guilds/${guildId}/chat?limit=15`, {
          signal: chatRequest.signal,
        });
        if (isMounted) {
          setMessages(result.messages || []);
          setHasOlderMessages(result.hasMore);
          setError("");
          requestAnimationFrame(() => {
            if (messageBox.current)
              messageBox.current.scrollTop = messageBox.current.scrollHeight;
          });
          timer = window.setTimeout(checkNewMessages, 5000);
        }
      } catch (error) {
        if (isMounted && error.name !== "AbortError") setError(error.message);
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    }
    async function checkNewMessages() {
      if (!isMounted) return;
      if (document.visibilityState === "hidden") {
        timer = window.setTimeout(checkNewMessages, 5000);
        return;
      }
      const newestMessageId = currentMessages.current.length
        ? currentMessages.current[currentMessages.current.length - 1].id
        : 0;
      try {
        const result = await api(
          `/api/guilds/${guildId}/chat?afterId=${newestMessageId}&limit=15`,
          { signal: chatRequest.signal },
        );
        if (isMounted && result.messages?.length) {
          const shouldScrollDown =
            messageBox.current &&
            messageBox.current.scrollHeight -
              messageBox.current.scrollTop -
              messageBox.current.clientHeight <
              80;
          setMessages((current) => mergeMessages(current, result.messages));
          if (shouldScrollDown)
            requestAnimationFrame(() =>
              latestMessage.current?.scrollIntoView({ behavior: "smooth" }),
            );
        }
        if (isMounted) timer = window.setTimeout(checkNewMessages, 5000);
      } catch (error) {
        if (isMounted && error.name !== "AbortError" && error.status !== 401) {
          setError(error.message);
          timer = window.setTimeout(checkNewMessages, 10000);
        }
      }
    }
    function refreshOnFocus() {
      if (document.visibilityState === "visible") loadRecentMessages();
    }
    loadRecentMessages();
    window.addEventListener("focus", refreshOnFocus);
    window.addEventListener("online", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnFocus);
    return () => {
      isMounted = false;
      chatRequest.abort();
      window.clearTimeout(timer);
      window.removeEventListener("focus", refreshOnFocus);
      window.removeEventListener("online", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnFocus);
    };
  }, [guildId]);
  const currentMessages = useRef(messages);
  currentMessages.current = messages;
  async function loadOlderMessages() {
    if (loadingOlder || !hasOlderMessages || !guildId || !messages.length)
      return;
    const oldestMessageId = messages[0].id;
    const container = messageBox.current;
      const previousHeight = container?.scrollHeight || 0;
    const previousTop = container?.scrollTop || 0;
    setLoadingOlder(true);
    try {
      const result = await api(
        `/api/guilds/${guildId}/chat?oldestMessageId=${oldestMessageId}&limit=15`,
      );
      setMessages((current) => [...(result.messages || []), ...current]);
      setHasOlderMessages(result.hasMore);
      setError("");
      requestAnimationFrame(() => {
        if (container)
          container.scrollTop =
            previousTop + container.scrollHeight - previousHeight;
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoadingOlder(false);
    }
  }
  async function sendMessage(event) {
    event.preventDefault();
    if (!draft.trim() || !guildId) return;
    try {
      const message = await apiPost(`/api/guilds/${guildId}/chat`, {
        content: draft.trim(),
      });
      setMessages((current) => [...current, message]);
      requestAnimationFrame(() =>
        latestMessage.current?.scrollIntoView({ behavior: "smooth" }),
      );
      setDraft("");
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }
  async function unsendMessage(message) {
    if (unsendingId || message.unsent) return;
    setUnsendingId(message.id);
    try {
      await apiDelete(`/api/guilds/${guildId}/chat/${message.id}`);
      setMessages((current) => current.map((row) => row.id === message.id
        ? { ...row, content: "This message was unsent.", unsent: true }
        : row));
      setOpenMessageMenuId(null);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUnsendingId(null);
    }
  }
  return (
    <aside
      className={`flex min-h-[340px] flex-col rounded-2xl border border-line
        bg-panel shadow-sm dark:border-night-line dark:bg-night-panel
        dark:text-night-text xl:sticky xl:top-6 xl:h-[calc(100vh-48px)] xl:min-h-0`}
    >
      <div className="border-b border-line p-5 dark:border-night-line">
        <h2 className="m-0 text-base font-semibold">Guild chat</h2>
        <p className="mb-3 mt-1 text-xs text-muted dark:text-night-muted">
          Talk with your guild members
        </p>
        <select
          aria-label="Choose guild chat"
          value={guildId}
          onChange={(event) => setGuildId(event.target.value)}
          className="h-11 w-full rounded-xl border border-line bg-panel-soft px-3 text-sm text-ink outline-none focus:border-accent dark:border-night-line dark:bg-night-raised dark:text-night-text"
        >
          {guilds.map((guild) => (
            <option key={guild.id} value={guild.id}>
              {guild.name}
            </option>
          ))}
        </select>
      </div>
      <div ref={messageBox} className="flex-1 space-y-4 overflow-y-auto p-4">

        {hasOlderMessages && (
          <button
            onClick={loadOlderMessages}
            disabled={loadingOlder}
            className="w-full rounded-lg bg-panel-soft py-2 text-xs
              font-semibold text-accent disabled:opacity-50"
          >
            {loadingOlder
              ? "Loading older messages…"
              : "Load 15 older messages"}
          </button>
        )}

        {loadingHistory && (
          <p className="py-5 text-center text-xs text-muted">
            Loading recent messages…
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
            {error}
          </p>
        )}

        {!guilds.length && (
          <p className="py-8 text-center text-xs text-muted">
            Join or create a guild to use chat.
          </p>
        )}

        {guilds.length > 0 && !loadingHistory && !messages.length && (
          <p className="py-8 text-center text-xs text-muted">
            No messages yet. Say hello!
          </p>
        )}
        {messages.map((message) => {
          const isOwnMessage = String(message.userId) === String(user.id);
          const menuOpen = openMessageMenuId === message.id;
          return (
            <div
              key={message.id}
              className={`flex items-center gap-2 ${isOwnMessage ? "flex-row-reverse" : ""}`}
            >
              <Avatar
                name={message.username}
                imageUrl={
                  message.avatarUrl ||
                  (isOwnMessage
                    ? user.avatarUrl || ""
                    : guildMembers.find(
                        (member) => String(member.userId) === String(message.userId),
                      )?.avatarUrl || "")
                }
                size="size-7"
              />

              <div className={`relative max-w-[calc(100%-2.25rem)] ${isOwnMessage ? "group" : ""}`}>
                <div
                  className={`max-w-full rounded-xl px-3 py-2
                    ${isOwnMessage
                      ? "bg-accent text-white"
                      : "bg-chat text-chat-text dark:bg-chat-night dark:text-chat-night-text"}`}
                >
                  <b className="block text-xs">{message.username}</b>
                  <p className={`m-0 whitespace-pre-wrap break-words text-xs ${message.unsent ? "italic opacity-75" : ""}`}>
                    {message.unsent ? "This message was unsent." : message.content}
                  </p>
                  <time className="mt-1 block text-right text-xs opacity-70">
                    {message.sentAt
                      ? new Date(`${message.sentAt}Z`).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Manila",
                        })
                      : ""}
                  </time>
                </div>

                {isOwnMessage && !message.unsent && (
                  <div
                    className="absolute right-full top-1/2 z-20 mr-1 -translate-y-1/2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setOpenMessageMenuId(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Message options"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      title="Message options"
                      onClick={() => setOpenMessageMenuId(menuOpen ? null : message.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setOpenMessageMenuId(null);
                      }}
                      className="grid size-7 place-items-center rounded-full border-0 bg-panel text-muted shadow-sm hover:bg-panel-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent active:scale-95 dark:bg-night-raised dark:text-night-muted dark:hover:text-night-text"
                    >
                      <svg aria-hidden="true" viewBox="0 0 4 16" className="h-4 w-1 fill-current">
                        <circle cx="2" cy="2" r="1.5" />
                        <circle cx="2" cy="8" r="1.5" />
                        <circle cx="2" cy="14" r="1.5" />
                      </svg>
                    </button>
                    {menuOpen && (
                      <div
                        role="menu"
                        aria-label="Message options"
                        className="absolute right-full top-1/2 mr-1 -translate-y-1/2 whitespace-nowrap rounded-lg border border-line bg-panel p-1 shadow-lg dark:border-night-line dark:bg-night-raised"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          disabled={unsendingId === message.id}
                          onClick={() => unsendMessage(message)}
                          className="rounded-md border-0 bg-transparent px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-accent active:opacity-70 disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-950/30"
                        >
                          {unsendingId === message.id ? "Unsending…" : "Unsend message"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={latestMessage} />
      </div>
      <form
        onSubmit={sendMessage}
        className="flex gap-2 border-t border-line p-4 dark:border-night-line"
      >
        <input
          value={draft}
          maxLength="2000"
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a message…"
          disabled={!guildId}
          className="min-w-0 flex-1 rounded-xl border border-line bg-panel-soft px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent dark:border-night-line dark:bg-night-raised dark:text-night-text"
        />
        <button
          disabled={!guildId || !draft.trim()}
          className="rounded-xl bg-accent px-4 text-sm font-semibold text-white transition duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </aside>
  );
}
