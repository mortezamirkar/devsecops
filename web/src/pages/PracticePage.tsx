import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchPractice, getCachedPractice } from "../practices";
import { useProgress } from "../progress";
import type { Practice } from "../types";

export function PracticePage() {
  const { slug = "" } = useParams();
  const [practice, setPractice] = useState<Practice>(() => {
    return (
      getCachedPractice(slug) || {
        slug,
        stub: true,
        checklist: [],
        quiz: [],
        lab: null,
      }
    );
  });
  const [loading, setLoading] = useState(!getCachedPractice(slug));
  const { progress, updateArticle } = useProgress();
  const articleProgress = progress.articles[slug] || {};

  const [checklistDone, setChecklistDone] = useState<string[]>(
    articleProgress.checklistDone || [],
  );
  const [labStepsDone, setLabStepsDone] = useState<string[]>(
    articleProgress.labStepsDone || [],
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(
    typeof articleProgress.quizScore === "number"
      ? articleProgress.quizScore
      : null,
  );

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedPractice(slug);
    if (cached) {
      setPractice(cached);
      setLoading(false);
    } else {
      setLoading(true);
      void fetchPractice(slug).then((data) => {
        if (!cancelled) {
          setPractice(data);
          setLoading(false);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    setChecklistDone(articleProgress.checklistDone || []);
    setLabStepsDone(articleProgress.labStepsDone || []);
    setScore(
      typeof articleProgress.quizScore === "number"
        ? articleProgress.quizScore
        : null,
    );
    setAnswers({});
    setSubmitted(false);
  }, [slug, articleProgress.checklistDone, articleProgress.labStepsDone, articleProgress.quizScore]);

  const toggleChecklist = async (id: string) => {
    const next = checklistDone.includes(id)
      ? checklistDone.filter((x) => x !== id)
      : [...checklistDone, id];
    setChecklistDone(next);
    await updateArticle(slug, { checklistDone: next, read: true });
  };

  const toggleLab = async (id: string) => {
    const next = labStepsDone.includes(id)
      ? labStepsDone.filter((x) => x !== id)
      : [...labStepsDone, id];
    setLabStepsDone(next);
    await updateArticle(slug, { labStepsDone: next, read: true });
  };

  const submitQuiz = async () => {
    let correct = 0;
    for (const q of practice.quiz) {
      if (answers[q.id] === q.answer) correct += 1;
    }
    setScore(correct);
    setSubmitted(true);
    await updateArticle(slug, {
      quizScore: correct,
      quizTotal: practice.quiz.length,
      read: true,
    });
  };

  if (loading && practice.stub) {
    return (
      <section className="practice flash">
        <p className="muted">Loading practice…</p>
      </section>
    );
  }

  if (practice.stub) {
    return (
      <section className="practice flash">
        <h1 className="section-title">Practice coming soon</h1>
        <p className="muted">
          This topic is on the learning path. A checklist, quiz, and local lab
          will be added here. You can still mark the article as read.
        </p>
        <Link className="btn secondary" to={`/article/${slug}`}>
          Back to article
        </Link>
      </section>
    );
  }

  return (
    <section className="practice flash">
      <div className="crumb">
        <Link to={`/article/${slug}`}>← Back to article</Link>
      </div>
      <h1 className="section-title">Practice</h1>
      <p className="muted" style={{ marginTop: "-0.5rem" }}>
        Check understanding, then run the local lab on your machine.
      </p>

      <div className="panel">
        <h2>Checklist</h2>
        <ul className="check-list">
          {practice.checklist.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={checklistDone.includes(item.id)}
                  onChange={() => void toggleChecklist(item.id)}
                />
                <span>{item.text}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h2>Quiz</h2>
        {practice.quiz.map((q) => (
          <div className="quiz-q" key={q.id}>
            <strong>{q.prompt}</strong>
            <div className="choices">
              {q.choices.map((choice, idx) => (
                <label key={choice}>
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === idx}
                    disabled={submitted}
                    onChange={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                    }
                  />
                  <span>{choice}</span>
                </label>
              ))}
            </div>
            {submitted && (
              <p
                className={`feedback ${answers[q.id] === q.answer ? "ok" : "bad"}`}
              >
                {answers[q.id] === q.answer ? "Correct. " : "Not quite. "}
                {q.explain}
              </p>
            )}
          </div>
        ))}
        <div className="cta-row" style={{ marginTop: "1rem" }}>
          <button
            className="btn"
            disabled={
              submitted ||
              practice.quiz.some((q) => answers[q.id] === undefined)
            }
            onClick={() => void submitQuiz()}
          >
            Check answers
          </button>
          {score !== null && (
            <span className="muted">
              Score: {score}/{practice.quiz.length}
            </span>
          )}
        </div>
      </div>

      {practice.lab && (
        <div className="panel">
          <h2>{practice.lab.title}</h2>
          {practice.lab.prereqs.length > 0 && (
            <p className="muted">
              Prerequisites: {practice.lab.prereqs.join(" · ")}
            </p>
          )}
          <ul className="lab-steps">
            {practice.lab.steps.map((step) => (
              <li key={step.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={labStepsDone.includes(step.id)}
                    onChange={() => void toggleLab(step.id)}
                  />
                  <span>
                    <div>{step.instruction}</div>
                    {step.command && (
                      <pre className="command">{step.command}</pre>
                    )}
                    {step.expect && (
                      <p className="expect">Expect: {step.expect}</p>
                    )}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
