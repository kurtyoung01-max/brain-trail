"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type Tab = "home" | "learn" | "review" | "library" | "progress" | "settings";

type Lesson = {
  id: string;
  title: string;
  topic: string;
  summary: string;
  prompt: string;
  xp: number;
};

type Flashcard = {
  id: string;
  question: string;
  answer: string;
  topic: string;
};

type Progress = {
  xp: number;
  streak: number;
  dailyGoal: number;
  displayName: string;
  completedLessons: string[];
  reviewedCards: string[];
  lastSessionDate: string | null;
};

const STORAGE_KEY = "brain-trail-progress-v1";

const lessons: Lesson[] = [
  {
    id: "stoic-control",
    title: "Control the controllable",
    topic: "Philosophy",
    summary:
      "Put energy into your actions, choices, and standards. Stop wasting fuel on the weather, other people, and old mistakes.",
    prompt: "What is one thing today that you can control directly?",
    xp: 25,
  },
  {
    id: "first-principles",
    title: "First principles thinking",
    topic: "Technology",
    summary:
      "Break a problem down to the parts that are definitely true, then rebuild from there. It cuts through noise fast.",
    prompt: "What assumption in your current problem deserves a hard look?",
    xp: 25,
  },
  {
    id: "memory-cues",
    title: "Memory needs cues",
    topic: "Learning",
    summary:
      "Your brain retrieves better when information is attached to a place, image, action, or story. Dry facts need handles.",
    prompt: "How could you turn one fact into a visual cue?",
    xp: 25,
  },
  {
    id: "zone-two",
    title: "Zone 2 builds the engine",
    topic: "Fitness",
    summary:
      "Easy cardio helps build aerobic capacity without frying your nervous system. Boring, useful, rude how well it works.",
    prompt: "Where could you fit one easy cardio session this week?",
    xp: 25,
  },
  {
    id: "capture-system",
    title: "Capture beats memory",
    topic: "Organisation",
    summary:
      "Do not ask your brain to be a filing cabinet. Capture tasks fast, then process them later with a clear head.",
    prompt: "What is one open loop you should capture right now?",
    xp: 25,
  },
];

const flashcards: Flashcard[] = [
  {
    id: "llm",
    topic: "Technology",
    question: "What does an LLM predict?",
    answer: "The next likely token based on patterns learned from training data and the current prompt.",
  },
  {
    id: "memento-mori",
    topic: "Philosophy",
    question: "What is the point of memento mori?",
    answer: "To remember life is limited, so your choices today should not be wasted on nonsense.",
  },
  {
    id: "spaced-repetition",
    topic: "Learning",
    question: "Why does spaced repetition work?",
    answer: "It reviews information just as forgetting starts, which strengthens recall over time.",
  },
  {
    id: "compound-movement",
    topic: "Fitness",
    question: "What is a compound movement?",
    answer: "An exercise using multiple joints and muscle groups, such as a squat, deadlift, row, or press.",
  },
];

const defaultProgress: Progress = {
  xp: 0,
  streak: 0,
  dailyGoal: 50,
  displayName: "Kurt",
  completedLessons: [],
  reviewedCards: [],
  lastSessionDate: null,
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function mergeProgress(value: unknown): Progress {
  if (!value || typeof value !== "object") return defaultProgress;

  const parsed = value as Partial<Progress>;

  return {
    ...defaultProgress,
    ...parsed,
    completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
    reviewedCards: Array.isArray(parsed.reviewedCards) ? parsed.reviewedCards : [],
    xp: Number.isFinite(parsed.xp) ? Number(parsed.xp) : 0,
    streak: Number.isFinite(parsed.streak) ? Number(parsed.streak) : 0,
    dailyGoal: Number.isFinite(parsed.dailyGoal) ? Number(parsed.dailyGoal) : 50,
  };
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [progress, setProgress] = useState<Progress>(defaultProgress);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [notice, setNotice] = useState("Progress is stored on this device.");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setProgress(mergeProgress(JSON.parse(stored)));
    } catch {
      setNotice("Saved progress could not be loaded, so a fresh trail has started.");
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      setNotice("Progress could not be saved on this device.");
    }
  }, [progress]);

  const completedToday = progress.lastSessionDate === todayKey();
  const completedLessonCount = progress.completedLessons.length;
  const reviewedCardCount = progress.reviewedCards.length;
  const completionPercent = Math.min(100, Math.round((progress.xp / Math.max(progress.dailyGoal, 1)) * 100));

  const nextLesson = useMemo(
    () => lessons.find((lesson) => !progress.completedLessons.includes(lesson.id)) ?? lessons[0],
    [progress.completedLessons],
  );

  function addXp(amount: number) {
    setProgress((current) => ({
      ...current,
      xp: current.xp + amount,
      streak: current.lastSessionDate === todayKey() ? current.streak : current.streak + 1,
      lastSessionDate: todayKey(),
    }));
  }

  function completeLesson(lesson: Lesson) {
    setProgress((current) => {
      const alreadyCompleted = current.completedLessons.includes(lesson.id);

      return {
        ...current,
        xp: alreadyCompleted ? current.xp : current.xp + lesson.xp,
        streak: current.lastSessionDate === todayKey() ? current.streak : current.streak + 1,
        completedLessons: alreadyCompleted
          ? current.completedLessons
          : [...current.completedLessons, lesson.id],
        lastSessionDate: todayKey(),
      };
    });
    setNotice(`${lesson.title} completed. ${lesson.xp} XP added.`);
  }

  function markReviewed(card: Flashcard, rating: "again" | "hard" | "good" | "easy") {
    const xpValue = rating === "easy" ? 18 : rating === "good" ? 15 : rating === "hard" ? 10 : 5;

    setProgress((current) => ({
      ...current,
      xp: current.xp + xpValue,
      streak: current.lastSessionDate === todayKey() ? current.streak : current.streak + 1,
      reviewedCards: Array.from(new Set([...current.reviewedCards, card.id])),
      lastSessionDate: todayKey(),
    }));
    setFlippedCardId(null);
    setNotice(`${card.topic} card reviewed. ${xpValue} XP added.`);
  }

  function exportProgress() {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `brain-trail-progress-${todayKey()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Progress exported as a JSON backup.");
  }

  function importProgress(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = mergeProgress(JSON.parse(String(reader.result)));
        setProgress(imported);
        setNotice("Progress imported successfully.");
      } catch {
        setNotice("That file could not be imported. Use a Brain Trail JSON backup.");
      }
    };
    reader.readAsText(file);
  }

  function resetProgress() {
    setProgress(defaultProgress);
    setFlippedCardId(null);
    setNotice("Progress reset. Fresh start, less drama.");
  }

  function renderHome() {
    return (
      <>
        <section className="hero-card">
          <p className="hero-eyebrow">Offline microlearning</p>
          <h2>Build your brain one trail at a time.</h2>
          <p>
            Short lessons, flashcards, review reps, and local progress tracking. No login. No backend. No gatekeeping weirdness.
          </p>
          <div className="actions">
            <button className="btn btn-primary" type="button" onClick={() => setActiveTab("learn")}>
              Start today
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => setActiveTab("review")}>
              Review cards
            </button>
          </div>
        </section>

        <section className="stats-grid" aria-label="Progress stats">
          <div className="stat-card">
            <span>Total XP</span>
            <strong>{progress.xp}</strong>
          </div>
          <div className="stat-card">
            <span>Streak</span>
            <strong>{progress.streak}</strong>
          </div>
          <div className="stat-card">
            <span>Lessons</span>
            <strong>{completedLessonCount}/{lessons.length}</strong>
          </div>
          <div className="stat-card">
            <span>Reviews</span>
            <strong>{reviewedCardCount}/{flashcards.length}</strong>
          </div>
        </section>

        <section className="card">
          <h3>Daily goal</h3>
          <p>{completionPercent}% of today&apos;s XP target complete.</p>
          <div className="progress-bar" aria-label="Daily goal progress">
            <span style={{ width: `${completionPercent}%` }} />
          </div>
          <div className="pill-row">
            <span className="pill">Goal: {progress.dailyGoal} XP</span>
            <span className="pill">{completedToday ? "Session done today" : "Session waiting"}</span>
          </div>
        </section>

        <section className="section-title">
          <div>
            <h2>Next lesson</h2>
            <p>Small enough to finish before coffee gets cold.</p>
          </div>
        </section>
        <LessonCard lesson={nextLesson} completed={progress.completedLessons.includes(nextLesson.id)} onComplete={completeLesson} />
      </>
    );
  }

  function renderLearn() {
    return (
      <>
        <section className="section-title">
          <div>
            <h2>Learn</h2>
            <p>One clear idea. One practical prompt.</p>
          </div>
        </section>
        <div className="grid">
          {lessons.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              completed={progress.completedLessons.includes(lesson.id)}
              onComplete={completeLesson}
            />
          ))}
        </div>
      </>
    );
  }

  function renderReview() {
    return (
      <>
        <section className="section-title">
          <div>
            <h2>Review</h2>
            <p>Flip the card, rate the recall, bank the XP.</p>
          </div>
        </section>
        <div className="grid">
          {flashcards.map((card) => {
            const isFlipped = flippedCardId === card.id;

            return (
              <article className="review-card" key={card.id}>
                <div className="pill-row">
                  <span className="pill">{card.topic}</span>
                  {progress.reviewedCards.includes(card.id) ? <span className="pill">Reviewed</span> : null}
                </div>
                <h3>{isFlipped ? card.answer : card.question}</h3>
                <p>{isFlipped ? "How strong was your recall?" : "Try answering before you flip it."}</p>
                <div className="actions" style={{ marginTop: 14 }}>
                  <button className="btn btn-secondary" type="button" onClick={() => setFlippedCardId(isFlipped ? null : card.id)}>
                    {isFlipped ? "Hide answer" : "Show answer"}
                  </button>
                  {isFlipped ? (
                    <>
                      <button className="btn btn-secondary" type="button" onClick={() => markReviewed(card, "again")}>
                        Again
                      </button>
                      <button className="btn btn-secondary" type="button" onClick={() => markReviewed(card, "hard")}>
                        Hard
                      </button>
                      <button className="btn btn-primary" type="button" onClick={() => markReviewed(card, "good")}>
                        Good
                      </button>
                      <button className="btn btn-primary" type="button" onClick={() => markReviewed(card, "easy")}>
                        Easy
                      </button>
                    </>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </>
    );
  }

  function renderLibrary() {
    return (
      <>
        <section className="section-title">
          <div>
            <h2>Library</h2>
            <p>Starter content loaded into the app.</p>
          </div>
        </section>
        <section className="card">
          <h3>Topics</h3>
          <div className="pill-row">
            {Array.from(new Set(lessons.map((lesson) => lesson.topic))).map((topic) => (
              <span className="pill" key={topic}>{topic}</span>
            ))}
          </div>
        </section>
        <div className="visual-steps">
          {lessons.map((lesson, index) => (
            <div className="visual-step" key={lesson.id}>
              <div className="step-icon">{index + 1}</div>
              <div>
                <strong>{lesson.title}</strong>
                <span>{lesson.summary}</span>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  function renderProgress() {
    const lessonProgress = Math.round((completedLessonCount / lessons.length) * 100);
    const reviewProgress = Math.round((reviewedCardCount / flashcards.length) * 100);

    return (
      <>
        <section className="section-title">
          <div>
            <h2>Progress</h2>
            <p>Simple local tracking for the MVP.</p>
          </div>
        </section>
        <section className="card">
          <h3>Lesson completion</h3>
          <p>{lessonProgress}% complete.</p>
          <div className="progress-bar"><span style={{ width: `${lessonProgress}%` }} /></div>
        </section>
        <section className="card" style={{ marginTop: 12 }}>
          <h3>Review coverage</h3>
          <p>{reviewProgress}% of cards reviewed.</p>
          <div className="progress-bar"><span style={{ width: `${reviewProgress}%` }} /></div>
        </section>
        <section className="card" style={{ marginTop: 12 }}>
          <h3>Manual XP boost</h3>
          <p>Use this when you complete an offline learning rep.</p>
          <div className="actions" style={{ marginTop: 14 }}>
            <button className="btn btn-primary" type="button" onClick={() => addXp(10)}>Add 10 XP</button>
            <button className="btn btn-secondary" type="button" onClick={() => addXp(25)}>Add 25 XP</button>
          </div>
        </section>
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <section className="section-title">
          <div>
            <h2>Settings</h2>
            <p>No accounts. Your data stays on this device.</p>
          </div>
        </section>
        <section className="card grid">
          <div className="field">
            <label htmlFor="displayName">Display name</label>
            <input
              id="displayName"
              value={progress.displayName}
              onChange={(event) => setProgress((current) => ({ ...current, displayName: event.target.value }))}
            />
          </div>
          <div className="field">
            <label htmlFor="dailyGoal">Daily XP goal</label>
            <input
              id="dailyGoal"
              min="10"
              step="5"
              type="number"
              value={progress.dailyGoal}
              onChange={(event) => setProgress((current) => ({ ...current, dailyGoal: Number(event.target.value) || 50 }))}
            />
          </div>
          <div className="actions">
            <button className="btn btn-primary" type="button" onClick={exportProgress}>Export progress</button>
            <label className="btn btn-secondary" htmlFor="importProgress">Import progress</label>
            <input id="importProgress" type="file" accept="application/json" onChange={importProgress} style={{ display: "none" }} />
          </div>
          <button className="btn btn-secondary" type="button" onClick={resetProgress}>Reset progress</button>
        </section>
      </>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="logo" aria-hidden="true">BT</div>
          <div>
            <h1>Brain Trail</h1>
            <p>Welcome back, {progress.displayName || "mate"}</p>
          </div>
        </div>
        <button className="settings-link" type="button" onClick={() => setActiveTab("settings")} aria-label="Open settings">
          ⚙
        </button>
      </header>

      {activeTab === "home" ? renderHome() : null}
      {activeTab === "learn" ? renderLearn() : null}
      {activeTab === "review" ? renderReview() : null}
      {activeTab === "library" ? renderLibrary() : null}
      {activeTab === "progress" ? renderProgress() : null}
      {activeTab === "settings" ? renderSettings() : null}

      <p className="notice" style={{ marginTop: 18 }}>{notice}</p>

      <nav className="tabs" aria-label="Main navigation">
        <TabButton active={activeTab === "home"} label="Home" icon="⌂" onClick={() => setActiveTab("home")} />
        <TabButton active={activeTab === "learn"} label="Learn" icon="L" onClick={() => setActiveTab("learn")} />
        <TabButton active={activeTab === "review"} label="Review" icon="R" onClick={() => setActiveTab("review")} />
        <TabButton active={activeTab === "library"} label="Library" icon="B" onClick={() => setActiveTab("library")} />
        <TabButton active={activeTab === "progress"} label="Stats" icon="S" onClick={() => setActiveTab("progress")} />
      </nav>
    </main>
  );
}

function LessonCard({
  lesson,
  completed,
  onComplete,
}: {
  lesson: Lesson;
  completed: boolean;
  onComplete: (lesson: Lesson) => void;
}) {
  return (
    <article className="lesson-card">
      <div className="pill-row">
        <span className="pill">{lesson.topic}</span>
        <span className="pill">{lesson.xp} XP</span>
        {completed ? <span className="pill">Complete</span> : null}
      </div>
      <h3>{lesson.title}</h3>
      <p>{lesson.summary}</p>
      <div className="visual-step" style={{ marginTop: 14 }}>
        <div className="step-icon">?</div>
        <div>
          <strong>Prompt</strong>
          <span>{lesson.prompt}</span>
        </div>
      </div>
      <div className="actions" style={{ marginTop: 14 }}>
        <button className={completed ? "btn btn-secondary" : "btn btn-primary"} type="button" onClick={() => onComplete(lesson)}>
          {completed ? "Done" : "Mark complete"}
        </button>
      </div>
    </article>
  );
}

function TabButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button className={active ? "tab active" : "tab"} type="button" onClick={onClick}>
      <b>{icon}</b>
      <span>{label}</span>
    </button>
  );
}
