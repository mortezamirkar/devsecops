import { Link } from "react-router-dom";
import { useProgress } from "../progress";
import curriculumData from "../../content/curriculum.json";

function CompassIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function TerminalIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}

export function HomePage() {
  const { completion, orderedSlugs, progress } = useProgress();
  const resumeSlug =
    orderedSlugs.find((slug) => !progress.articles[slug]?.read) ||
    orderedSlugs[0];

  return (
    <div className="home-layout flash">
      <section className="hero">
        <p className="hero-kicker">Personal Learning Lab & Maturity Benchmark</p>
        <h1>OWASP DevSecOps Guideline</h1>
        <p className="hero-lead">
          Master secure software delivery pipelines with hands-on practice: read curated guidelines,
          audit your CI/CD against the OWASP Top 10 CI/CD risks, and measure your team’s maturity using our interactive radar.
        </p>
        <div className="cta-row">
          <Link className="btn btn-primary" to="/learn">
            Start Learning Path
          </Link>
          <Link className="btn btn-secondary" to="/maturity">
            Evaluate Maturity Radar
          </Link>
          {resumeSlug && (
            <Link className="btn btn-ghost" to={`/article/${resumeSlug}`}>
              Resume ({resumeSlug.split("-").slice(-2).join(" ")})
            </Link>
          )}
        </div>
        <ul className="hero-metrics" aria-label="Learning progress summary">
          <li>
            <strong>{completion.percent}%</strong>
            <span>Overall Path</span>
          </li>
          <li>
            <strong>
              {completion.read}/{completion.total}
            </strong>
            <span>Articles Read</span>
          </li>
          <li>
            <strong>{completion.practiced}</strong>
            <span>Practices Completed</span>
          </li>
        </ul>
      </section>

      <section className="bento-section" aria-label="Key Capabilities">
        <div className="bento-grid">
          <div className="bento-card featured">
            <div className="bento-icon-box">
              <CompassIcon />
            </div>
            <h3>Interactive Maturity Radar</h3>
            <p>
              Assess your pipeline across 5 core dimensions based on <strong>OWASP DSOMM</strong> and <strong>NIST SSDF (SP 800-218)</strong>.
              Generate real-time spider charts and download audit-ready compliance gap reports.
            </p>
            <Link to="/maturity" className="card-link">Launch Assessment &rarr;</Link>
          </div>

          <div className="bento-card">
            <div className="bento-icon-box">
              <ShieldIcon />
            </div>
            <h3>OWASP Top 10 CI/CD & SLSA</h3>
            <p>
              Defend delivery pipelines against Poisoned Pipeline Execution (PPE), dependency abuse, and unverified artifacts with SLSA Build L3 and Sigstore signing.
            </p>
            <Link to="/article/2-3-6-4-OWASP-Top-10-CICD-Security-Risks" className="card-link">Explore Pipeline Risks &rarr;</Link>
          </div>

          <div className="bento-card">
            <div className="bento-icon-box">
              <BookIcon />
            </div>
            <h3>{curriculumData.modules.reduce((acc, m) => acc + m.slugs.length, 0)} Structured Lessons</h3>
            <p>
              Comprehensive curriculum across People, Process (Design, Develop, Build, Test, Release, Deploy, Operate), and Governance.
            </p>
            <Link to="/learn" className="card-link">View Full Syllabus &rarr;</Link>
          </div>

          <div className="bento-card">
            <div className="bento-icon-box">
              <TerminalIcon />
            </div>
            <h3>Quizzes & Hands-on Labs</h3>
            <p>
              Every topic features concept-check quizzes with explanations and terminal-based local labs to execute on your workstation.
            </p>
            <Link to="/article/2-3-6-6-OpenSSF-Scorecard-and-Automated-Gates/practice" className="card-link">Try Sample Lab &rarr;</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
