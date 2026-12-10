import { useEffect, useState } from "react";
import { api, apiDelete, apiPost } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import DeckCard from "../components/DeckCard.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TextInput from "../components/TextInput.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
export default function DecksPage({ user, onEditDeck, onStartQuiz }) {
  const [decks, setDecks] = useState([]);
  const [guilds, setGuilds] = useState([]);
  const [guildId, setGuildId] = useState("");
  const [cardCounts, setCounts] = useState({});
  const [leaderGuildIds, setLeaderGuildIds] = useState([]);
  const [form, setForm] = useState({ title: "", subject: "", description: "" });
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  async function loadDecks() {
    setLoading(true);
    setError("");
    try {
      const [deckRows, guildRows] = await Promise.all([
        api("/api/decks/getAllDecks"),
        api("/api/guilds"),
      ]);
      setDecks(deckRows || []);
      setGuilds(guildRows || []);
      const leaderGuilds = await Promise.all(
        (guildRows || []).map(async (guild) => {
          try {
            const members = await api(
              `/api/guild-members/getMembersByGuild/${guild.id}`,
            );
            return members.some(
              (member) =>
                String(member.userId) === String(user.id) &&
                member.role === "LEADER",
            )
              ? String(guild.id)
              : null;
          } catch {
            return null;
          }
        }),
      );
      setLeaderGuildIds(leaderGuilds.filter(Boolean));
      if (!guildId && guildRows?.length) setGuildId(String(guildRows[0].id));
      const deckCardCounts = await Promise.all(
        (deckRows || []).map(async (deck) => {
          try {
            const cards = await api(
              `/api/flashcards/getFlashcardsByDeck/${deck.id}`,
            );
            return [deck.id, cards.length];
          } catch {
            return [deck.id, 0];
          }
        }),
      );
      setCounts(Object.fromEntries(deckCardCounts));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const firstLoad = window.setTimeout(() => loadDecks(), 0);
    function updateConnection() {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) window.setTimeout(() => loadDecks(), 0);
    }
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.clearTimeout(firstLoad);
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);
  const guildDecks = guildId
    ? decks.filter((deck) => String(deck.guildId) === guildId)
    : decks;
  async function saveDeck(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await apiPost("/api/decks/postNewDeck", {
        title: form.title,
        subject: form.subject,
        description: form.description,
        guild: { id: Number(guildId) },
        createdBy: { id: user.id },
      });
      setForm({ title: "", subject: "", description: "" });
      setShowCreate(false);
      setNotice("Deck created.");
      await loadDecks();
    } catch (error) {
      setError(error.message);
    }
  }

  async function deleteDeck(deck) {
    const cardCount = cardCounts[deck.id] || 0;
    if (
      !window.confirm(
        `Delete "${deck.title}"? This also deletes its ${cardCount} flashcards and any quizzes and results that use this deck.`,
      )
    ) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await apiDelete(`/api/decks/deleteDeck/${deck.id}`);
      setNotice(`"${deck.title}" was deleted.`);
      await loadDecks();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="STUDY LIBRARY"
        title="Study decks"
        subtitle="Shared flashcards your guild builds together"
        action={
          <PrimaryButton onClick={() => setShowCreate(!showCreate)}>
            ＋ New deck
          </PrimaryButton>
        }
      />
      <ErrorBanner error={error} />

      {!isOnline && (
        <p className="mb-3 rounded-lg border border-line bg-panel-soft px-3 py-2 text-xs text-muted dark:border-night-line dark:bg-night-raised">
          Offline study library · previously loaded decks and flashcards are available to view. Changes and quizzes need a connection.
        </p>
      )}

      {notice && <p className="mb-3 text-xs text-emerald-700">{notice}</p>}

      {showCreate && (
        <Panel className="mb-4">
          <h3 className="mb-3 mt-0 text-sm font-bold">
            Create a shared deck
          </h3>

          {guilds.length ? (
            <form onSubmit={saveDeck} className="grid gap-2 md:grid-cols-2">
              <TextInput
                required
                placeholder="Deck title"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
              />
              <select
                aria-label="Select a guild for this deck"
                className="h-11 rounded-xl border border-line bg-panel px-3 text-sm text-ink outline-none focus:border-accent dark:border-night-line dark:bg-night-raised dark:text-night-text"
                required
                value={guildId}
                onChange={(event) => setGuildId(event.target.value)}
              >
                {guilds.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <TextInput
                placeholder="Subject"
                value={form.subject}
                onChange={(event) =>
                  setForm({ ...form, subject: event.target.value })
                }
              />
              <TextInput
                placeholder="Description"
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />
              <PrimaryButton type="submit" className="md:col-span-2">
                Create deck
              </PrimaryButton>
            </form>
          ) : (
            <p className="m-0 text-xs text-muted">
              Join or create a guild before making a shared deck.
            </p>
          )}
        </Panel>
      )}

      {guilds.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {guilds.map((guild) => (

            <button
              key={guild.id}
              onClick={() => setGuildId(String(guild.id))}
              className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors hover:bg-accent-soft dark:hover:bg-night-line
                ${String(guild.id) === guildId
                  ? "bg-ink text-white"
                  : "bg-panel text-ink-soft dark:bg-night-raised dark:text-night-text"}`}
            >
              {guild.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <Loading label="Loading decks and flashcards…" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {guildDecks.map((deck) => (

            <DeckCard
              key={deck.id}
              deck={deck}
              count={cardCounts[deck.id] || 0}
              canDelete={
                String(deck.createdById) === String(user.id) ||
                leaderGuildIds.includes(String(deck.guildId))
              }
              onDelete={() => deleteDeck(deck)}
              onEdit={() => onEditDeck(deck)}
              onQuiz={() => onStartQuiz(deck)}
            />
          ))}

          {!guildDecks.length && (
            <Panel className="text-sm text-muted">
              No decks in this guild yet.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
