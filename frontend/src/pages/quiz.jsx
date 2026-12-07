import { useEffect, useState } from "react";
import { api, apiPost } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TextInput from "../components/TextInput.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
import emoji from "../assets/emoji.js";
export default function QuizPage({ user, onUserUpdate }) {
  const [quizzes, setQuizzes] = useState([]);
  const [guilds, setGuilds] = useState([]);
  const [decks, setDecks] = useState([]);
  const [selectedGuild, setSelectedGuild] = useState("");
  const [form, setForm] = useState({
    title: "",
    deckId: "",
    timeLimitSeconds: "60",
  });
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [viewingResults, setViewingResults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function loadQuizzes() {
    setLoading(true);
    setError("");
    try {
      const [quizRows, guildRows, deckRows] = await Promise.all([
        api("/api/group-quizzes/getAllGroupQuizzes"),
        api("/api/guilds"),
        api("/api/decks/getAllDecks"),
      ]);
      setQuizzes(quizRows || []);
      setGuilds(guildRows || []);
      setDecks(deckRows || []);
      if (!selectedGuild && guildRows?.length)
        setSelectedGuild(String(guildRows[0].id));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadQuizzes();
  }, []);
  const availableGuildDecks = decks.filter(
    (deck) => String(deck.guildId) === selectedGuild,
  );
  useEffect(() => {
    if (availableGuildDecks.length)
      setForm((current) => ({
        ...current,
        deckId: current.deckId || String(availableGuildDecks[0].id),
      }));
  }, [availableGuildDecks]);
  async function createQuiz(event) {
    event.preventDefault();
    setError("");
    try {
      await apiPost("/api/group-quizzes/postNewGroupQuiz", {
        title: form.title,
        timeLimitSeconds: Number(form.timeLimitSeconds),
        guild: { id: Number(selectedGuild) },
        deck: { id: Number(form.deckId) },
        createdBy: { id: user.id },
      });
      setForm((current) => ({ ...current, title: "" }));
      await loadQuizzes();
    } catch (error) {
      setError(error.message);
    }
  }
  async function openQuizSession(quiz) {
    setError("");
    setResult(null);
    setViewingResults(false);
    setAnswers({});
    try {
      setActive(await api(`/api/group-quizzes/${quiz.id}/session`));
    } catch (error) {
      setError(error.message);
    }
  }
  async function startQuiz(quiz) {
    setError("");
    try {
      await apiPost(`/api/group-quizzes/${quiz.id}/start`, {});
      await openQuizSession(quiz);
      await loadQuizzes();
    } catch (error) {
      setError(error.message);
    }
  }
  async function submitQuiz(event) {
    event.preventDefault();
    setError("");
    try {
      const answerMap = {};
      (active.questions || []).forEach((question) => {
        answerMap[question.id] = answers[question.id] || "";
      });
      const quizResult = await apiPost(
        `/api/group-quizzes/${active.id}/submit`,
        { answers: answerMap },
      );
      try {
        const updatedUser = await api("/api/session");
        onUserUpdate?.(updatedUser);
      } catch {}
      const quizScores = await api(`/api/group-quizzes/${active.id}/results`);
      setViewingResults(false);
        setResult({ ...quizResult, rows: quizScores.results || [] });
      await loadQuizzes();
    } catch (error) {
      setError(error.message);
    }
  }
  if (active)
    return (
      <QuizSession
        quiz={active}
        result={result}
        viewingResults={viewingResults}
        answers={answers}
        setAnswers={setAnswers}
        onSubmit={submitQuiz}
        onClose={() => {
          setActive(null);
          setResult(null);
          loadQuizzes();
        }}
        error={error}
        onStart={() => startQuiz({ id: active.id })}
        user={user}
      />
    );

  return (
    <>
      <PageHeading
        eyebrow="PLAY & LEARN"
        title="Group quizzes"
        subtitle="Create a quiz from a shared deck or join a live round."
      />
      <ErrorBanner error={error} />
      <Panel className="mb-5">
        <h3 className="mb-3 mt-0 text-[12px] font-bold">Create a quiz</h3>

        {guilds.length && availableGuildDecks.length ? (
          <form
            onSubmit={createQuiz}
            className="grid gap-2 md:grid-cols-2 xl:grid-cols-4"
          >
            <TextInput
              required
              placeholder="Quiz title"
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
            />
            <select
              className={`h-10 rounded-[10px] border border-[#dedaf8] bg-white px-3
                text-[11px] text-[#272440] outline-none focus:border-[#7a6ce0]
                focus:ring-2 focus:ring-[#5b4bdb]/10`}
              value={selectedGuild}
              onChange={(event) => {
                setSelectedGuild(event.target.value);
                setForm({ ...form, deckId: "" });
              }}
            >
              {guilds.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <select
              required
              className={`h-10 rounded-[10px] border border-[#dedaf8] bg-white px-3
                text-[11px] text-[#272440] outline-none focus:border-[#7a6ce0]
                focus:ring-2 focus:ring-[#5b4bdb]/10`}
              value={form.deckId}
              onChange={(event) =>
                setForm({ ...form, deckId: event.target.value })
              }
            >
              {availableGuildDecks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <TextInput
                type="number"
                min="10"
                max="3600"
                required
                value={form.timeLimitSeconds}
                onChange={(event) =>
                  setForm({ ...form, timeLimitSeconds: event.target.value })
                }
              />
              <PrimaryButton type="submit">Create quiz</PrimaryButton>
            </div>
          </form>
        ) : (
          <p className="m-0 text-[10px] text-[#77749a]">
            Create a guild and a shared deck with flashcards before hosting a
            quiz.
          </p>
        )}
      </Panel>

      {loading ? (
        <Loading label="Loading quizzes…" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {quizzes.map((quiz) => (
            <Panel key={quiz.id}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="grid size-10 place-items-center rounded-xl bg-[#fff2d2]">
                  {emoji.quiz}
                </span>

                <span
                  className={`rounded-full px-2 py-1 text-[8px] font-bold
                    ${quiz.status === "ACTIVE"
                      ? "bg-rose-50 text-rose-600"
                      : "bg-[#eeeaff] text-[#5b4bdb]"}`}
                >
                  {quiz.status}
                </span>
              </div>
              <h3 className="mb-1 mt-0 text-[12px] font-bold">{quiz.title}</h3>
              <p className="mb-3 mt-0 text-[9px] text-[#77749a]">

                {quiz.questions?.length || 0} questions ·{" "}

                {Math.round((quiz.timeLimitSeconds || 60) / 60)} min
              </p>
              <div className="flex gap-2">

                {quiz.status === "WAITING" && quiz.hostId === user.id ? (
                  <PrimaryButton onClick={() => startQuiz(quiz)}>
                    Start quiz
                  </PrimaryButton>
                ) : quiz.status === "ACTIVE" ? (
                  <button
                    onClick={() => openQuizSession(quiz)}
                    className="rounded-[10px] bg-[#f0edff] px-4 py-2.5 text-[10px] font-semibold text-[#5b4bdb]"
                  >
                    Join live quiz
                  </button>
                ) : (
                  <span className="rounded-[10px] bg-[#f7f6fb] px-4 py-2.5 text-[10px] text-[#77749a]">

              {quiz.status === "COMPLETED"
                      ? "Completed"
                      : "Waiting for host"}
                  </span>
                )}

                {quiz.status !== "WAITING" && (
                  <button
                    onClick={async () => {
                      try {
                        const [session, quizScores] = await Promise.all([
                          api(`/api/group-quizzes/${quiz.id}/session`),
                          api(`/api/group-quizzes/${quiz.id}/results`),
                        ]);
                        setActive(session);
                        setViewingResults(true);
                        setResult({
                          rows: quizScores.results || [],
                          score: null,
                          totalQuestions: null,
                        });
                      } catch (error) {
                        setError(error.message);
                      }
                    }}
                    className="rounded-[10px] px-3 py-2 text-[10px] text-[#77749a]"
                  >
                    Results
                  </button>
                )}
              </div>
            </Panel>
          ))}

          {!quizzes.length && (
            <Panel className="text-[10px] text-[#77749a]">
              No quizzes yet. Create one from a deck with flashcards.
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
function QuizSession({
  quiz,
  result,
  viewingResults,
  answers,
  setAnswers,
  onSubmit,
  onClose,
  error,
  onStart,
  user,
}) {
  const userIsHost = quiz.hostId === user.id;
  return (
    <div className="min-h-[70vh]">
      <div
        className={`mb-5 flex items-center justify-between rounded-[15px] bg-white
          px-4 py-3 text-[#211e3d] dark:bg-[#242236] dark:text-[#f4f3fa]`}
      >
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="text-lg text-[#77749a]">
            ×
          </button>
          <b className="text-[12px]">{quiz.title}</b>

          <span
            className={`rounded-full px-2 py-1 text-[8px] font-bold
              ${quiz.status === "ACTIVE"
                ? "bg-rose-50 text-rose-600"
                : "bg-[#f0edff] text-[#5b4bdb]"}`}
          >
            {quiz.status}
          </span>
        </div>
        <span className="text-[10px] text-[#77749a]">

          {quiz.timeLimitSeconds || 0}s
        </span>
      </div>
      <ErrorBanner error={error} />

      {quiz.status === "WAITING" && (
        <Panel className="mb-4">
          <h2 className="mt-0 text-[18px] font-bold">Waiting for host</h2>
          <p className="text-[11px] text-[#77749a]">
            The host must start the quiz before participants can submit answers.
          </p>

          {userIsHost && (
            <PrimaryButton onClick={onStart}>Start quiz</PrimaryButton>
          )}
        </Panel>
      )}

      {result ? (
        <Panel>
          <h2 className="mt-0 text-[18px] font-bold">

            {viewingResults
              ? "Quiz results"
              : `You scored ${result.score ?? "—"} / ${result.totalQuestions ?? "—"}`}
          </h2>

          {result.xpEarned != null && (
            <p className="text-[11px] text-[#5b4bdb]">
              +{result.xpEarned} XP earned
            </p>
          )}
          <h3 className="text-[12px] font-semibold">Results</h3>
          {result.rows?.map((row) => (
            <p key={row.userId} className="text-[10px]">
              {row.username}: {row.score}/{row.totalQuestions}
            </p>
          ))}
        </Panel>
      ) : (

        quiz.status === "ACTIVE" && (
          <form onSubmit={onSubmit} className="space-y-3">
            <p className="text-[10px] text-[#77749a]">
              Answer each flashcard question. Your answers are checked when you
              submit.
            </p>
            {quiz.questions?.map((question, index) => (

              <Panel key={question.id}>
                <p className="mb-2 mt-0 text-[9px] text-[#77749a]">
                  Question {index + 1}
                </p>
                <h3 className="mb-3 mt-0 text-[13px] font-semibold">
                  {question.question}
                </h3>
                <TextInput
                  required
                  value={answers[question.id] || ""}
                  onChange={(event) =>
                    setAnswers({
                      ...answers,
                      [question.id]: event.target.value,
                    })
                  }
                  placeholder="Type your answer"
                />
              </Panel>
            ))}
            <PrimaryButton type="submit">Submit answers</PrimaryButton>
          </form>
        )
      )}
    </div>
  );
}
