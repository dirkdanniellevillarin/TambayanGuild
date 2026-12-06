import { useEffect, useState } from "react";
import { api, apiDelete, apiPost, apiPut } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import EditableCard from "../components/EditableCard.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";

export default function EditDeckPage({ deck, onBack }) {
  const [cards, setCards] = useState([]);
  const [form, setForm] = useState({ question: "", answer: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCards() {
    if (!deck?.id) return;
    setLoading(true);
    setError("");
    try {
      setCards(
        (await api(`/api/flashcards/getFlashcardsByDeck/${deck.id}`)) || [],
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadCards();
  }, [deck?.id]);

  async function addCard(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await apiPost("/api/flashcards/postNewFlashcard", {
        deck: { id: deck.id },
        ...form,
      });
      setForm({ question: "", answer: "" });
      setNotice("Card added.");
      await loadCards();
    } catch (error) {
      setError(error.message);
    }
  }
  async function saveCard(card, values) {
    setError("");
    setNotice("");
    try {
      await apiPut(`/api/flashcards/putFlashcardDetails?id=${card.id}`, values);
      setNotice("Card saved.");
      await loadCards();
    } catch (error) {
      setError(error.message);
    }
  }
  async function deleteCard(card) {
    if (!window.confirm("Delete this flashcard?")) return;
    setError("");
    try {
      await apiDelete(`/api/flashcards/deleteFlashcard/${card.id}`);
      setNotice("Card deleted.");
      await loadCards();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <>
      <button
        onClick={onBack}
        className="mb-3 text-[10px] font-semibold text-[#5b4bdb]"
      >
        ← Back to decks
      </button>
      <PageHeading
        eyebrow="DECK EDITOR"
        title={deck?.title || "Edit deck cards"}
        subtitle={`${cards.length} flashcards in this shared deck`}
      />
      <ErrorBanner error={error} />
      {notice && <p className="mb-3 text-[10px] text-emerald-700">{notice}</p>}
      <Panel className="mb-4">
        <h3 className="mb-3 mt-0 text-[12px] font-bold">Add a flashcard</h3>
        <form onSubmit={addCard} className="grid gap-2 md:grid-cols-2">
          <textarea
            required
            value={form.question}
            onChange={(event) =>
              setForm({ ...form, question: event.target.value })
            }
            placeholder="Question"
            className="min-h-20 rounded-[10px] border border-[#dedaf8] p-3
              text-[10px] outline-none focus:border-[#7a6ce0]"
          />
          <textarea
            required
            value={form.answer}
            onChange={(event) =>
              setForm({ ...form, answer: event.target.value })
            }
            placeholder="Answer"
            className="min-h-20 rounded-[10px] border border-[#dedaf8] p-3
              text-[10px] outline-none focus:border-[#7a6ce0]"
          />
          <PrimaryButton type="submit" className="md:col-span-2">
            ＋ Add card
          </PrimaryButton>
        </form>
      </Panel>
      {loading ? (
        <Loading label="Loading flashcards…" />
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {cards.map((card, index) => (
            <EditableCard
              key={card.id}
              card={card}
              index={index}
              onSave={saveCard}
              onDelete={deleteCard}
            />
          ))}
          {!cards.length && (
            <Panel className="text-[10px] text-[#77749a]">
              This deck has no flashcards yet.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
