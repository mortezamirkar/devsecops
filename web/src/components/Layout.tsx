import { NavLink, Outlet } from "react-router-dom";
import { useProgress } from "../progress";

export function Layout() {
  const { completion } = useProgress();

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
        <div className="progress-ring" title="Overall completion">
          <div className="bar">
            <span style={{ width: `${completion.percent}%` }} />
          </div>
          <span>{completion.percent}%</span>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
