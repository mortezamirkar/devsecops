import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import curriculum from "../../content/curriculum.json";
import { fetchArticles } from "../api";
import { articleStatus, useProgress } from "../progress";
export function LearnPage() {
  const { progress, orderedSlugs } = useProgress();
  const [titles, setTitles] = useState<Record<string, string>>({});

  useEffect(() => {
    void fetchArticles().then(({ articles }) => {
      const map: Record<string, string> = {};
      for (const a of articles) map[a.slug] = a.title;
      setTitles(map);
    });
  }, []);

  const currentSlug = useMemo(() => {
    return (
      orderedSlugs.find((slug) => articleStatus(progress, slug) === "todo") ||
      orderedSlugs[orderedSlugs.length - 1]
    );
  }, [orderedSlugs, progress]);

  return (
    <section className="flash">
      <h1 className="section-title">Learning path</h1>
      <p className="muted" style={{ marginTop: "-0.5rem", marginBottom: "1.5rem" }}>
        Follow the guideline pillars in order. Soft gating — skip anytime, but
        finishing practice unlocks the strongest learning loop.
      </p>
      <div className="timeline">
        {curriculum.modules.map((mod) => (
          <div className="module" key={mod.id}>
            <h2>{mod.title}</h2>
            <ol className="steps">
              {mod.slugs.map((slug) => {
                const status = articleStatus(progress, slug);
                const cls =
                  status === "practiced"
                    ? "done"
                    : slug === currentSlug
                      ? "current"
                      : "";
                const label =
                  status === "practiced"
                    ? "Practiced"
                    : status === "read"
                      ? "Read"
                      : slug === currentSlug
                        ? "Current"
                        : "Todo";
                const pillClass =
                  status === "practiced"
                    ? "status-pill done"
                    : slug === currentSlug
                      ? "status-pill current"
                      : "status-pill";
                return (
                  <li key={slug} className={cls}>
                    <Link to={`/article/${slug}`}>
                      <span>{titles[slug] || slug.replace(/-/g, " ")}</span>
                      <span className={`meta ${pillClass}`}>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
