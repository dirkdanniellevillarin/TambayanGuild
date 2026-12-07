import { useEffect, useState } from "react";
import { api, apiPost } from "../services/api.js";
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
  const [form, setForm] = useState({ title: "", subject: "", description: "" });
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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
    loadDecks();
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

      {notice && <p className="mb-3 text-[10px] text-emerald-700">{notice}</p>}

      {showCreate && (
        <Panel className="mb-4">
          <h3 className="mb-3 mt-0 text-[12px] font-bold">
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
                className={`h-10 rounded-[10px] border border-[#dedaf8] bg-white px-3
                  text-[11px] text-[#272440] outline-none focus:border-[#7a6ce0]
                  focus:ring-2 focus:ring-[#5b4bdb]/10`}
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
            <p className="m-0 text-[10px] text-[#77749a]">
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
              className={`rounded-full px-3 py-2 text-[9px] font-semibold
                ${String(guild.id) === guildId
                  ? "bg-[#211e3d] text-white"
                  : "bg-white text-[#4a476b]"}`}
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
              onEdit={() => onEditDeck(deck)}
              onQuiz={() => onStartQuiz(deck)}
            />
          ))}

          {!guildDecks.length && (
            <Panel className="text-[11px] text-[#77749a]">
              No decks in this guild yet.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
