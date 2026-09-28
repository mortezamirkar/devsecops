import { Link } from "react-router-dom";
import { useProgress } from "../progress";

export function HomePage() {
  const { completion, orderedSlugs, progress } = useProgress();
  const resumeSlug =
    orderedSlugs.find((slug) => !progress.articles[slug]?.read) ||
    orderedSlugs[0];

  return (
    <section className="hero flash">
      <h1>DevSecOps Lab</h1>
      <p>
        Learn the OWASP DevSecOps Guideline as a guided path — read each topic,
        check your understanding, then run local practice tasks on your machine.
      </p>
      <div className="cta-row">
        <Link className="btn" to="/learn">
          Start learning path
        </Link>
        {resumeSlug && (
          <Link className="btn secondary" to={`/article/${resumeSlug}`}>
            Resume
          </Link>
        )}
      </div>
      <div className="progress-ring">
        <div className="bar">
          <span style={{ width: `${completion.percent}%` }} />
        </div>
        <span>
          {completion.read}/{completion.total} read · {completion.practiced}{" "}
          practiced
        </span>
      </div>
    </section>
  );
}
