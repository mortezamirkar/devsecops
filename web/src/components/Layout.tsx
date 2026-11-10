import { NavLink, Outlet } from "react-router-dom";
import { useProgress } from "../progress";
import { useTheme } from "../theme-context";

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Layout() {
  const { completion } = useProgress();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <strong>DevSecOps Lab</strong>
          <span>OWASP guideline learning path</span>
        </NavLink>
        <nav className="nav" aria-label="Primary">
          <NavLink to="/learn" className={({ isActive }) => (isActive ? "active" : "")}>
            Path
          </NavLink>
          <NavLink
            to="/maturity"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Maturity Radar
          </NavLink>
          <NavLink
            to="/progress"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Progress
          </NavLink>
        </nav>
        <div className="topbar-end">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            <span className="theme-toggle-track" aria-hidden="true">
              <span className="theme-toggle-thumb" data-mode={theme} />
              <span className="theme-icon sun">
                <SunIcon />
              </span>
              <span className="theme-icon moon">
                <MoonIcon />
              </span>
            </span>
          </button>
          <div
            className="progress-ring"
            role="meter"
            aria-label="Overall completion"
            aria-valuenow={completion.percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="bar">
              <span style={{ width: `${completion.percent}%` }} />
            </div>
            <span>{completion.percent}%</span>
          </div>
        </div>
      </header>
      <main id="main-content" className="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
