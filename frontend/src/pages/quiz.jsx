import { useEffect, useState } from "react";
import { api, apiDelete, apiPost } from "../services/api.js";
import Panel from "../components/Panel.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TextInput from "../components/TextInput.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import Loading from "../components/Loading.jsx";
export default function QuizPage({ user, onUserUpdate }) {
  const [quizzes, setQuizzes] = useState([]);
  const [guilds, setGuilds] = useState([]);
  const [decks, setDecks] = useState([]);
  const [selectedGuild, setSelectedGuild] = useState("");
  const [form, setForm] = useState({
    title: "",
    deckId: "",
    timeLimitSeconds: "60",
    scheduledAt: "",
    scheduledEndsAt: "",
  });
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [viewingResults, setViewingResults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [joiningQuizId, setJoiningQuizId] = useState(null);
  const [deletingQuizId, setDeletingQuizId] = useState(null);
  const [error, setError] = useState("");
  async function loadQuizzes(showLoading = true) {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const [quizRows, guildRows, deckRows] = await Promise.all([
        api("/api/group-quizzes/getAllGroupQuizzes"),
        api("/api/guilds"),
        api("/api/decks/getAllDecks"),
      ]);
      setQuizzes(quizRows || []);
      setGuilds(guildRows || []);
      const decksWithCardCounts = await Promise.all(
        (deckRows || []).map(async (deck) => {
          try {
            const cards = await api(
              `/api/flashcards/getFlashcardsByDeck/${deck.id}`,
            );
            return { ...deck, flashcardCount: cards.length };
          } catch {
            return { ...deck, flashcardCount: 0 };
          }
        }),
      );
      setDecks(decksWithCardCounts);
      if (!selectedGuild && guildRows?.length)
        setSelectedGuild(String(guildRows[0].id));
    } catch (error) {
      setError(error.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }
  useEffect(() => {
    loadQuizzes();
    let isMounted = true;
    const refreshTimer = window.setInterval(() => {
      api("/api/group-quizzes/getAllGroupQuizzes")
        .then((quizRows) => {
          if (isMounted) setQuizzes(quizRows || []);
        })
        .catch((error) => {
          if (isMounted) setError(error.message);
        });
    }, 5000);
    return () => {
      isMounted = false;
      window.clearInterval(refreshTimer);
    };
  }, []);
  const availableGuildDecks = decks.filter(
    (deck) => String(deck.guildId) === selectedGuild && deck.flashcardCount > 0,
  );
  const selectedGuildDecks = decks.filter(
    (deck) => String(deck.guildId) === selectedGuild,
  );
  useEffect(() => {
    setForm((current) => {
      if (!availableGuildDecks.length) {
        return current.deckId ? { ...current, deckId: "" } : current;
      }
      const selectedDeckIsAvailable = availableGuildDecks.some(
        (deck) => String(deck.id) === current.deckId,
      );
      return selectedDeckIsAvailable
        ? current
        : { ...current, deckId: String(availableGuildDecks[0].id) };
    });
  }, [selectedGuild, decks]);
  async function createQuiz(event) {
    event.preventDefault();
    setError("");
    const earliestAllowedStart = Date.now() + 2 * 60 * 1000;
    const scheduledStart = form.scheduledAt
      ? new Date(form.scheduledAt).getTime()
      : null;
    if (scheduledStart !== null && scheduledStart < earliestAllowedStart) {
      setError("Choose a start time at least 2 minutes from now.");
      return;
    }
    if (form.scheduledAt && !form.scheduledEndsAt) {
      setError("Choose an end date and time for the scheduled quiz.");
      return;
    }
    if (form.scheduledEndsAt && !form.scheduledAt) {
      setError("Choose a start date and time for the scheduled quiz.");
      return;
    }
    if (form.scheduledAt && form.scheduledEndsAt
        && new Date(form.scheduledEndsAt) <= new Date(form.scheduledAt)) {
      setError("The end date and time must be after the start.");
      return;
    }
    try {
      await apiPost("/api/group-quizzes/postNewGroupQuiz", {
        title: form.title,
        timeLimitSeconds: Number(form.timeLimitSeconds),
        scheduledAt: form.scheduledAt
          ? new Date(form.scheduledAt).toISOString().slice(0, 19)
          : null,
        scheduledEndsAt: form.scheduledEndsAt
          ? new Date(form.scheduledEndsAt).toISOString().slice(0, 19)
          : null,
        guild: { id: Number(selectedGuild) },
        deck: { id: Number(form.deckId) },
        createdBy: { id: user.id },
      });
      setForm((current) => ({ ...current, title: "" }));
      await loadQuizzes();
    } catch (error) {
      setError(
        error.status === 400 && error.message === "Bad Request"
          ? "Quiz could not be created. Make sure the selected deck has at least one flashcard and the schedule is valid."
          : error.message,
      );
    }
  }
  async function openQuizSession(quiz) {
    if (joiningQuizId === quiz.id) return;
    setJoiningQuizId(quiz.id);
    setError("");
    setResult(null);
    setViewingResults(false);
    setAnswers({});
    try {
      setActive(await api(`/api/group-quizzes/${quiz.id}/session`));
    } catch (error) {
      setError(error.message);
    } finally {
      setJoiningQuizId(null);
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
  async function deleteQuiz(quiz) {
    if (!window.confirm(`Delete the finished quiz "${quiz.title}" and its results?`))
      return;
    setError("");
    setDeletingQuizId(quiz.id);
    try {
      await apiDelete(`/api/group-quizzes/deleteGroupQuiz/${quiz.id}`);
      setQuizzes((current) => current.filter((item) => item.id !== quiz.id));
    } catch (error) {
      setError(error.message);
    } finally {
      setDeletingQuizId(null);
    }
  }
  async function submitAnswer(questionId, answer) {
    setError("");
    try {
      const latest = await apiPost(`/api/group-quizzes/${active.id}/answer`, {
        questionId,
        answer,
      });
      setActive(latest);
      if (latest.status === "FINISHED") await handleQuizFinished(active.id);
    } catch (error) {
      setError(error.message);
    }
  }
  async function handleQuizFinished(quizId) {
    try {
      const updatedUser = await api("/api/session");
      onUserUpdate?.(updatedUser);
    } catch {}
    try {
      const quizScores = await api(`/api/group-quizzes/${quizId}/results`);
      setViewingResults(true);
      setResult({ rows: quizScores.results || [], score: null, totalQuestions: null });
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
        onSubmit={submitAnswer}
        onClose={() => {
          setActive(null);
          setResult(null);
          loadQuizzes();
        }}
        error={error}
        onStart={() => startQuiz({ id: active.id })}
        onSessionUpdate={setActive}
        onQuizFinished={handleQuizFinished}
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
        <h3 className="mb-3 mt-0 text-sm font-bold">Create a quiz</h3>

        {guilds.length ? (
          <form
            onSubmit={createQuiz}
            className="grid gap-4 md:grid-cols-2"
          >
            <label className="block text-xs font-medium text-muted">
              Quiz title
              <TextInput
                required
                placeholder="Quiz title"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                className="mt-1"
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Guild
              <select
                required
                aria-label="Choose a guild"
                className="mt-1 h-11 w-full rounded-xl border border-line bg-panel px-3 text-sm text-ink outline-none focus:border-accent dark:border-night-line dark:bg-night-raised dark:text-night-text"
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
            </label>
            <label className="block text-xs font-medium text-muted">
              Flashcard deck
              <select
                required
                aria-label="Choose a deck"
                disabled={!availableGuildDecks.length}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-panel px-3 text-sm text-ink outline-none focus:border-accent dark:border-night-line dark:bg-night-raised dark:text-night-text"
                value={form.deckId}
                onChange={(event) =>
                  setForm({ ...form, deckId: event.target.value })
                }
              >
                {availableGuildDecks.length ? (
                  availableGuildDecks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))
                ) : (
                  <option value="">
                    {selectedGuildDecks.length
                      ? "No decks with flashcards"
                      : "No decks in this guild"}
                  </option>
                )}
              </select>
              {!availableGuildDecks.length && (
                <span className="mt-1 block text-xs text-muted">
                  {selectedGuildDecks.length
                    ? "Add at least one flashcard to a deck in this guild."
                    : "Choose a guild with a shared deck to create a quiz."}
                </span>
              )}
            </label>
            <label className="block text-xs font-medium text-muted">
              Time per question (seconds)
              <TextInput
                type="number"
                min="10"
                max="3600"
                required
                value={form.timeLimitSeconds}
                onChange={(event) =>
                  setForm({ ...form, timeLimitSeconds: event.target.value })
                }
                className="mt-1"
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Start date and time (optional)
              <TextInput
                type="datetime-local"
                min={new Date(Date.now() + 2 * 60 * 1000 - new Date().getTimezoneOffset() * 60000)
                  .toISOString()
                  .slice(0, 16)}
                value={form.scheduledAt}
                onChange={(event) => setForm({
                  ...form,
                  scheduledAt: event.target.value,
                  scheduledEndsAt: form.scheduledEndsAt < event.target.value
                    ? ""
                    : form.scheduledEndsAt,
                })}
                className="mt-1"
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              End date and time
              <TextInput
                type="datetime-local"
                min={form.scheduledAt || new Date(
                  Date.now() + 2 * 60 * 1000 - new Date().getTimezoneOffset() * 60000,
                ).toISOString().slice(0, 16)}
                required={Boolean(form.scheduledAt)}
                value={form.scheduledEndsAt}
                onChange={(event) =>
                  setForm({ ...form, scheduledEndsAt: event.target.value })
                }
                className="mt-1"
              />
            </label>
            <div className="flex flex-col gap-3 border-t border-line pt-4 dark:border-night-line sm:flex-row sm:items-center md:col-span-2 sm:justify-between">
              <p className="m-0 text-xs text-muted">
                Scheduled quizzes open and close at these times. The time limit
                applies separately to each question.
              </p>
              <PrimaryButton
                type="submit"
                disabled={!availableGuildDecks.length}
                className="sm:min-w-40"
              >
                Create quiz
              </PrimaryButton>
            </div>
          </form>
        ) : (
          <p className="m-0 text-xs text-muted">
            Create or join a guild before hosting a quiz.
          </p>
        )}
      </Panel>

      {loading ? (
        <Loading label="Loading quizzes…" />
      ) : (
        <div className="space-y-6">
          {["WAITING", "ACTIVE"].map((status) => {
            const sectionQuizzes = quizzes.filter((quiz) => quiz.status === status);
            if (!sectionQuizzes.length) return null;
            return (
              <section key={status}>
                <h2 className="mb-3 text-sm font-semibold text-muted">
                  {status === "ACTIVE" ? "Live quizzes" : "Upcoming quizzes"}
                </h2>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sectionQuizzes.map((quiz) => {
            const isScheduledForLater = quiz.scheduledAt
              && new Date(`${quiz.scheduledAt}Z`).getTime() > Date.now();
            const secondsPerQuestion = quiz.timeLimitSeconds || 60;
            const perQuestionLabel = secondsPerQuestion >= 60
              ? `${secondsPerQuestion / 60} min`
              : `${secondsPerQuestion} sec`;
            const questionCount = quiz.questionCount || quiz.questions?.length || 1;
            const totalDurationMinutes = Math.ceil(
              (quiz.durationSeconds || secondsPerQuestion * questionCount) / 60,
            );
            const durationLabel = `${perQuestionLabel} each · ${totalDurationMinutes} min total`;
            return (
            <Panel key={quiz.id}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="grid size-10 place-items-center rounded-xl bg-warning-soft text-xs font-bold uppercase tracking-wide text-warning">
                  Quiz
                </span>

                <span
                  className={`rounded-full px-2 py-1 text-xs font-bold
                    ${quiz.status === "ACTIVE"
                      ? "bg-rose-50 text-rose-600"
                      : "bg-accent-soft text-accent"}`}
                >
                  {quiz.status}
                </span>
              </div>
              <h3 className="mb-1 mt-0 text-sm font-bold">{quiz.title}</h3>
              <p className="mb-3 mt-0 text-xs text-muted">

                {quiz.questions?.length || 0} questions ·{" "}

                {durationLabel}
              </p>
              {quiz.scheduledAt && (
                <p className="mb-3 mt-0 text-xs text-muted">
                  {`Starts ${new Date(`${quiz.scheduledAt}Z`).toLocaleString()}`}
                  {quiz.scheduledEndsAt && (
                    <> · Ends {new Date(`${quiz.scheduledEndsAt}Z`).toLocaleString()}</>
                  )}
                </p>
              )}
              <div className="flex flex-wrap gap-2">

                {quiz.status === "WAITING" && quiz.hostId === user.id && !isScheduledForLater ? (
                  <PrimaryButton onClick={() => startQuiz(quiz)}>
                    Start quiz
                  </PrimaryButton>
                ) : quiz.status === "WAITING" && isScheduledForLater ? (
                  <span className="rounded-[10px] bg-panel-soft px-4 py-2.5 text-xs text-muted">
                    Starts at scheduled time
                  </span>
                ) : quiz.status === "ACTIVE" ? (
                  <button
                    onClick={() => openQuizSession(quiz)}
                    disabled={joiningQuizId === quiz.id}
                    className="rounded-[10px] bg-accent-soft px-4 py-2.5 text-xs font-semibold text-accent disabled:cursor-wait disabled:opacity-60"
                  >
                    {joiningQuizId === quiz.id ? "Joining…" : "Join live quiz"}
                  </button>
                ) : (
                  <span className="rounded-[10px] bg-panel-soft px-4 py-2.5 text-xs text-muted">
                    Waiting for host
                  </span>
                )}

                {quiz.status === "ACTIVE" && (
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
                    className="rounded-[10px] px-3 py-2 text-xs text-muted"
                  >
                    Results
                  </button>
                )}
              </div>
            </Panel>
          );
          })}
                </div>
              </section>
            );
          })}

          {quizzes.some((quiz) => ["FINISHED", "COMPLETED"].includes(quiz.status)) && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted">Finished quizzes</h2>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {quizzes
                  .filter((quiz) => ["FINISHED", "COMPLETED"].includes(quiz.status))
                  .map((quiz) => (
                    <Panel key={quiz.id}>
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <span className="grid size-10 place-items-center rounded-xl bg-warning-soft text-xs font-bold uppercase tracking-wide text-warning">
                          Quiz
                        </span>
                        <span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-bold text-accent">
                          Finished
                        </span>
                      </div>
                      <h3 className="mb-1 mt-0 text-sm font-bold">{quiz.title}</h3>
                      <p className="mb-3 mt-0 text-xs text-muted">
                        {quiz.questionCount || quiz.questions?.length || 0} questions
                      </p>
                      <div className="flex gap-2">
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
                          className="rounded-[10px] px-3 py-2 text-xs text-muted"
                        >
                          Results
                        </button>
                        {quiz.hostId === user.id && (
                          <button
                            onClick={() => deleteQuiz(quiz)}
                            disabled={deletingQuizId === quiz.id}
                            className="rounded-[10px] px-3 py-2 text-xs font-semibold text-rose-600 disabled:opacity-50"
                          >
                            {deletingQuizId === quiz.id ? "Deleting…" : "Delete quiz"}
                          </button>
                        )}
                      </div>
                    </Panel>
                  ))}
              </div>
            </section>
          )}

          {!quizzes.length && (
            <Panel className="text-xs text-muted">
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
  onSessionUpdate,
  onQuizFinished,
  user,
}) {
  const userIsHost = quiz.hostId === user.id;
  const secondsPerQuestion = quiz.timeLimitSeconds || 60;
  const [questionIndex, setQuestionIndex] = useState(quiz.currentQuestionIndex || 0);
  const [secondsLeft, setSecondsLeft] = useState(secondsPerQuestion);
  const question = quiz.questions?.[questionIndex];
  const isAnswered = question && quiz.answeredQuestionIds?.includes(question.id);

  useEffect(() => {
    setQuestionIndex(quiz.currentQuestionIndex || 0);
    setAnswers((current) => ({ ...current, ...(quiz.submittedAnswers || {}) }));
  }, [quiz.currentQuestionIndex, quiz.submittedAnswers, setAnswers]);

  useEffect(() => {
    if (quiz.status !== "ACTIVE" || !quiz.questionEndsAtEpochMillis) return;
    const updateTimer = () => {
      setSecondsLeft(Math.max(
        0,
        Math.ceil((quiz.questionEndsAtEpochMillis - Date.now()) / 1000),
      ));
    };
    updateTimer();
    const timer = window.setInterval(updateTimer, 500);
    return () => window.clearInterval(timer);
  }, [
    quiz.status,
    quiz.questionEndsAtEpochMillis,
  ]);

  useEffect(() => {
    if (quiz.status !== "ACTIVE" && !(quiz.status === "WAITING" && quiz.scheduledAt)) return;
    let isMounted = true;
    let timer;
    async function refreshSession() {
      try {
        const latest = await api(`/api/group-quizzes/${quiz.id}/session`);
        if (isMounted) {
          onSessionUpdate(latest);
          if (latest.status === "FINISHED" && quiz.status !== "FINISHED") {
            onQuizFinished(quiz.id);
          }
        }
      } catch {}
      if (isMounted) timer = window.setTimeout(refreshSession, 1500);
    }
    timer = window.setTimeout(refreshSession, 1500);
    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, [quiz.id, quiz.status, quiz.scheduledAt, onSessionUpdate, onQuizFinished]);

  function submitQuestion(event) {
    event.preventDefault();
    if (!question || isAnswered || secondsLeft === 0) return;
    onSubmit(question.id, answers[question.id] || "");
  }

  const timeLabel = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;
  return (
    <div className="min-h-[70vh]">
      <div
        className="mb-5 flex items-center justify-between rounded-2xl border border-line bg-panel px-4 py-3 text-ink dark:border-night-line dark:bg-night-panel dark:text-night-text"
      >
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="text-lg text-muted">
            ×
          </button>
          <b className="text-sm">{quiz.title}</b>

          <span
            className={`rounded-full px-2 py-1 text-xs font-bold
              ${quiz.status === "ACTIVE"
                ? "bg-rose-50 text-rose-600"
                : "bg-accent-soft text-accent"}`}
          >
            {quiz.status}
          </span>
        </div>
        <span className="text-xs font-semibold tabular-nums text-muted">
          {quiz.status === "ACTIVE"
            ? `${timeLabel} left for this question`
            : `${quiz.timeLimitSeconds || 0}s per question`}
        </span>
      </div>
      <ErrorBanner error={error} />

      {quiz.status === "WAITING" && (
        <Panel className="mb-4">
          <h2 className="mt-0 text-xl font-bold">Waiting for host</h2>
          <p className="text-sm text-muted">
            {quiz.scheduledAt
              ? `This quiz opens ${new Date(`${quiz.scheduledAt}Z`).toLocaleString()}${quiz.scheduledEndsAt ? ` and closes ${new Date(`${quiz.scheduledEndsAt}Z`).toLocaleString()}` : ""}.`
              : "The host must start the quiz before participants can submit answers."}
          </p>

          {userIsHost && !quiz.scheduledAt && (
            <PrimaryButton onClick={onStart}>Start quiz</PrimaryButton>
          )}
        </Panel>
      )}

      {result ? (
        <Panel>
          <h2 className="mt-0 text-xl font-bold">

            {viewingResults
              ? "Quiz results"
              : `You scored ${result.score ?? "—"} / ${result.totalQuestions ?? "—"}`}
          </h2>

          {result.xpEarned != null && (
            <p className="text-sm text-accent">
              +{result.xpEarned} XP earned
            </p>
          )}
          <h3 className="text-sm font-semibold">Results</h3>
          {result.rows?.map((row) => (
            <p key={row.userId} className="text-xs">
              {row.username}: {row.score}/{row.totalQuestions}
            </p>
          ))}
        </Panel>
      ) : quiz.status === "FINISHED" ? (
        <Panel>
          <h2 className="mb-2 mt-0 text-lg font-semibold">Quiz ended</h2>
          <p className="mb-0 text-sm text-muted">Return to the quiz list and open Results to see the scores.</p>
        </Panel>
      ) : (

        quiz.status === "ACTIVE" && (
          <form onSubmit={submitQuestion} className="space-y-3">
            <p className="text-xs text-muted">
              Everyone sees the same question. It advances after all quiz
              participants answer or the timer runs out.
            </p>
            {question && (
              <Panel key={question.id}>
                <p className="mb-2 mt-0 text-xs text-muted">
                  Question {questionIndex + 1} of {quiz.questions.length}
                </p>
                <h3 className="mb-3 mt-0 text-sm font-semibold">
                  {question.question}
                </h3>
                <TextInput
                  disabled={isAnswered || secondsLeft === 0}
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
            )}
            {isAnswered && (
              <p className="m-0 text-xs text-muted">
                Answer saved. Waiting for the other participants or the timer.
              </p>
            )}
            <PrimaryButton type="submit" disabled={isAnswered || secondsLeft === 0}>
              {secondsLeft === 0 ? "Moving to next question…" : isAnswered ? "Answer saved" : "Submit answer"}
            </PrimaryButton>
          </form>
        )
      )}
    </div>
  );
}
