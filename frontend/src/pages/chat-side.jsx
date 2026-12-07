import { useEffect, useRef, useState } from "react";
import { api, apiPost } from "../services/api.js";
import Avatar from "../components/Avatar.jsx";
export default function ChatSide({ user }) {
  const [guilds, setGuilds] = useState([]);
  const [guildMembers, setGuildMembers] = useState([]);
  const [guildId, setGuildId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const latestMessage = useRef(null);
  const messageBox = useRef(null);
  useEffect(() => {
    const chatRequest = new AbortController();
    let isMounted = true;
    async function loadGuilds(selectedId = "") {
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
    loadGuilds();
    window.addEventListener("app:guild-joined", handleGuildJoined);
    return () => {
      isMounted = false;
      chatRequest.abort();
      window.removeEventListener("app:guild-joined", handleGuildJoined);
    };
  }, []);
  useEffect(() => {
    if (!guildId) {
      setGuildMembers([]);
      return;
    }
    let isMounted = true;
    api(`/api/guild-members/getMembersByGuild/${guildId}`)
      .then((members) => {
        if (isMounted) setGuildMembers(members || []);
      })
      .catch((error) => {
        if (isMounted) setError(error.message);
      });
    return () => {
      isMounted = false;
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
          timer = window.setTimeout(checkNewMessages, 10000);
        }
      } catch (error) {
        if (isMounted && error.name !== "AbortError") setError(error.message);
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    }
    async function checkNewMessages() {
      if (!isMounted) return;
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
          setMessages((current) => {
            const shownMessageIds = new Set(
              current.map((message) => message.id),
            );
            return [
              ...current,
              ...result.messages.filter(
                (message) => !shownMessageIds.has(message.id),
              ),
            ];
          });
          if (shouldScrollDown)
            requestAnimationFrame(() =>
              latestMessage.current?.scrollIntoView({ behavior: "smooth" }),
            );
        }
        if (isMounted) timer = window.setTimeout(checkNewMessages, 10000);
      } catch (error) {
        if (isMounted && error.name !== "AbortError" && error.status !== 401) {
          setError(error.message);
          timer = window.setTimeout(checkNewMessages, 20000);
        }
      }
    }
    loadRecentMessages();
    return () => {
      isMounted = false;
      chatRequest.abort();
      window.clearTimeout(timer);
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
  return (
    <aside
      className={`flex min-h-[340px] flex-col rounded-2xl border border-[#e5e4eb]
        bg-white shadow-sm dark:border-[#39364a] dark:bg-[#242236]
        dark:text-[#f4f3fa] lg:sticky lg:top-5 lg:h-[calc(100vh-40px)] lg:min-h-0`}
    >
      <div className="border-b border-[#f0eef7] p-4">
        <h2 className="m-0 text-[13px] font-bold">Guild chat</h2>
        <p className="mb-2 mt-1 text-[9px] text-[#77749a]">
          Talk with your guild members
        </p>
        <select
          aria-label="Choose guild chat"
          value={guildId}
          onChange={(event) => setGuildId(event.target.value)}
          className={`h-9 w-full rounded-[9px] border border-[#abdcc0] bg-[#d9f7e8]
            px-2 text-[10px] text-[#174d32] dark:border-[#3b7254]
            dark:bg-[#234b36] dark:text-[#e7fff0]`}
        >
          {guilds.map((guild) => (
            <option key={guild.id} value={guild.id}>
              {guild.name}
            </option>
          ))}
        </select>
      </div>
      <div ref={messageBox} className="flex-1 space-y-3 overflow-y-auto p-3">

        {hasOlderMessages && (
          <button
            onClick={loadOlderMessages}
            disabled={loadingOlder}
            className="w-full rounded-lg bg-[#f5f3fb] py-2 text-[9px]
              font-semibold text-[#5b4bdb] disabled:opacity-50"
          >
            {loadingOlder
              ? "Loading older messages…"
              : "Load 15 older messages"}
          </button>
        )}

        {loadingHistory && (
          <p className="py-5 text-center text-[10px] text-[#77749a]">
            Loading recent messages…
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-rose-50 p-2 text-[9px] text-rose-700">
            {error}
          </p>
        )}

        {!guilds.length && (
          <p className="py-8 text-center text-[10px] text-[#77749a]">
            Join or create a guild to use chat.
          </p>
        )}

        {guilds.length > 0 && !loadingHistory && !messages.length && (
          <p className="py-8 text-center text-[10px] text-[#77749a]">
            No messages yet. Say hello!
          </p>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2 ${message.userId === user.id ? "flex-row-reverse" : ""}`}
          >

            <Avatar
              name={message.username}
              imageUrl={
                message.userId === user.id
                  ? user.avatarUrl || ""
                  : guildMembers.find((member) => member.userId === message.userId)
                      ?.avatarUrl || ""
              }
              size="size-7"
            />

            <div
              className={`max-w-[85%] rounded-xl px-3 py-2
                ${message.userId === user.id
                  ? "bg-[#5b4bdb] text-white"
                  : "bg-[#d9f7e8] text-[#174d32] dark:bg-[#234b36] dark:text-[#e7fff0]"}`}
            >
              <b className="block text-[8px]">{message.username}</b>
              <p className="m-0 whitespace-pre-wrap break-words text-[10px]">
                {message.content}
              </p>
              <time className="mt-1 block text-right text-[7px] opacity-70">

                {message.sentAt
                  ? new Date(message.sentAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </time>
            </div>
          </div>
        ))}
        <div ref={latestMessage} />
      </div>
      <form
        onSubmit={sendMessage}
        className="flex gap-2 border-t border-[#f0eef7] p-3"
      >
        <input
          value={draft}
          maxLength="2000"
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a message…"
          disabled={!guildId}
          className="min-w-0 flex-1 rounded-[10px] border border-[#dedaf8] px-3 py-2 text-[10px] outline-none focus:border-[#7a6ce0]"
        />
        <button
          disabled={!guildId || !draft.trim()}
          className="rounded-[10px] bg-[#5b4bdb] px-3 text-[10px] font-semibold text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </aside>
  );
}
