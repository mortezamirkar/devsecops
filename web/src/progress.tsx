import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fetchProgress, patchProgress } from "./api";
import type { ArticleProgress, Progress } from "./types";
import curriculum from "../content/curriculum.json";

type ProgressContextValue = {
  progress: Progress;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateArticle: (slug: string, patch: Partial<ArticleProgress>) => Promise<void>;
  orderedSlugs: string[];
  completion: {
    total: number;
    read: number;
    practiced: number;
    percent: number;
  };
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function isPracticed(p?: ArticleProgress) {
  if (!p) return false;
  const quizOk =
    typeof p.quizScore === "number" &&
    typeof p.quizTotal === "number" &&
    p.quizTotal > 0 &&
    p.quizScore / p.quizTotal >= 0.6;
  const labOk = (p.labStepsDone?.length || 0) > 0;
  const checklistOk = (p.checklistDone?.length || 0) > 0;
  return quizOk || labOk || checklistOk;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>({ articles: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const orderedSlugs = useMemo(
    () => curriculum.modules.flatMap((m) => m.slugs),
    [],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProgress();
      setProgress(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load progress");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateArticle = useCallback(
    async (slug: string, patch: Partial<ArticleProgress>) => {
      const updated = await patchProgress(slug, patch);
      setProgress((prev) => ({
        articles: { ...prev.articles, [slug]: updated },
      }));
    },
    [],
  );

  const completion = useMemo(() => {
    const total = orderedSlugs.length;
    let read = 0;
    let practiced = 0;
    for (const slug of orderedSlugs) {
      const p = progress.articles[slug];
      if (p?.read) read += 1;
      if (isPracticed(p)) practiced += 1;
    }
    const doneUnits = read + practiced;
    const percent = total === 0 ? 0 : Math.round((doneUnits / (total * 2)) * 100);
    return { total, read, practiced, percent };
  }, [orderedSlugs, progress]);

  const value = useMemo(
    () => ({
      progress,
      loading,
      error,
      refresh,
      updateArticle,
      orderedSlugs,
      completion,
    }),
    [progress, loading, error, refresh, updateArticle, orderedSlugs, completion],
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}

export function articleStatus(
  progress: Progress,
  slug: string,
): "todo" | "read" | "practiced" {
  const p = progress.articles[slug];
  if (isPracticed(p)) return "practiced";
  if (p?.read) return "read";
  return "todo";
}
