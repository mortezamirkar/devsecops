import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchArticles } from "../api";
import { articleStatus, useProgress } from "../progress";

export function ProgressPage() {
  const { completion, orderedSlugs, progress } = useProgress();
  const [titles, setTitles] = useState<Record<string, string>>({});

  useEffect(() => {
    void fetchArticles().then(({ articles }) => {
      const map: Record<string, string> = {};
      for (const a of articles) map[a.slug] = a.title;
      setTitles(map);
    });
  }, []);

  const resumeSlug = useMemo(() => {
    return (
      orderedSlugs.find((slug) => articleStatus(progress, slug) !== "practiced") ||
      orderedSlugs[0]
    );
  }, [orderedSlugs, progress]);

  const weak = useMemo(() => {
    return orderedSlugs
      .map((slug) => {
        const p = progress.articles[slug];
        const ratio =
          p && typeof p.quizScore === "number" && typeof p.quizTotal === "number" && p.quizTotal > 0
            ? p.quizScore / p.quizTotal
            : null;
        return { slug, ratio, read: Boolean(p?.read) };
      })
      .filter((x) => x.ratio !== null && (x.ratio as number) < 0.7)
      .slice(0, 5);
  }, [orderedSlugs, progress]);

  return (
    <section className="flash">
      <h1 className="section-title">Your progress</h1>
      <div className="stats-grid">
        <div className="stat">
          <strong>{completion.percent}%</strong>
          <span>Overall</span>
        </div>
        <div className="stat">
          <strong>
            {completion.read}/{completion.total}
          </strong>
          <span>Articles read</span>
        </div>
        <div className="stat">
          <strong>{completion.practiced}</strong>
          <span>Practiced</span>
        </div>
      </div>

      <div className="cta-row" style={{ marginBottom: "2rem" }}>
        {resumeSlug && (
          <Link className="btn" to={`/article/${resumeSlug}`}>
            Resume learning
          </Link>
        )}
        <Link className="btn secondary" to="/learn">
          Open path
        </Link>
      </div>

      {weak.length > 0 && (
        <>
          <h2 className="section-title" style={{ fontSize: "1.35rem" }}>
            Review these quizzes
          </h2>
          <ul className="steps">
            {weak.map((item) => (
              <li key={item.slug}>
                <Link to={`/article/${item.slug}/practice`}>
                  <span>{titles[item.slug] || item.slug}</span>
                  <span className="meta">
                    {Math.round((item.ratio as number) * 100)}%
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
