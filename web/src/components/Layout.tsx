import { NavLink, Outlet } from "react-router-dom";
import { useProgress } from "../progress";
import { useTheme } from "../theme-context";

export function Layout() {
  const { completion } = useProgress();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <strong>DevSecOps Lab</strong>
          <span>OWASP guideline learning path</span>
        </NavLink>
        <nav className="nav">
          <NavLink to="/learn" className={({ isActive }) => (isActive ? "active" : "")}>
            Path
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
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            <span className="theme-toggle-track" aria-hidden="true">
              <span className="theme-toggle-thumb" data-mode={theme} />
              <span className="theme-icon sun">☀</span>
              <span className="theme-icon moon">☾</span>
            </span>
          </button>
          <div className="progress-ring" title="Overall completion">
            <div className="bar">
              <span style={{ width: `${completion.percent}%` }} />
            </div>
            <span>{completion.percent}%</span>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
