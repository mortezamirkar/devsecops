import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProgressProvider } from "./progress";
import { ThemeProvider } from "./theme-context";
import { HomePage } from "./pages/HomePage";

// Lazy-loaded routes for optimal bundle splitting (aligned with next-bundle-optimizer principles)
const LearnPage = lazy(() =>
  import("./pages/LearnPage").then((m) => ({ default: m.LearnPage })),
);
const MaturityPage = lazy(() =>
  import("./pages/MaturityPage").then((m) => ({ default: m.MaturityPage })),
);
const ProgressPage = lazy(() =>
  import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage })),
);
const ArticlePage = lazy(() =>
  import("./pages/ArticlePage").then((m) => ({ default: m.ArticlePage })),
);
const PracticePage = lazy(() =>
  import("./pages/PracticePage").then((m) => ({ default: m.PracticePage })),
);

function RouteLoading() {
  return (
    <div className="flash" style={{ padding: "2rem 0", color: "var(--ink-muted)" }}>
      <p className="muted">Loading view…</p>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route
                path="learn"
                element={
                  <Suspense fallback={<RouteLoading />}>
                    <LearnPage />
                  </Suspense>
                }
              />
              <Route
                path="maturity"
                element={
                  <Suspense fallback={<RouteLoading />}>
                    <MaturityPage />
                  </Suspense>
                }
              />
              <Route
                path="progress"
                element={
                  <Suspense fallback={<RouteLoading />}>
                    <ProgressPage />
                  </Suspense>
                }
              />
              <Route
                path="article/:slug"
                element={
                  <Suspense fallback={<RouteLoading />}>
                    <ArticlePage />
                  </Suspense>
                }
              />
              <Route
                path="article/:slug/practice"
                element={
                  <Suspense fallback={<RouteLoading />}>
                    <PracticePage />
                  </Suspense>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ProgressProvider>
    </ThemeProvider>
  );
}
