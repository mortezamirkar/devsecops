import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Link, useParams } from "react-router-dom";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { fetchArticle, getCachedArticle, prefetchArticle } from "../api";
import { useProgress } from "../progress";
import type { Article } from "../types";

type TocItem = { id: string; text: string; level: number };

function buildToc(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const lines = markdown.split("\n");
  for (const line of lines) {
    const m = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!m) continue;
    const text = m[2].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
    const id = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    items.push({ id, text, level: m[1].length });
  }
  return items;
}

export function ArticlePage() {
  const { slug = "" } = useParams();
  const { orderedSlugs, progress, updateArticle } = useProgress();
  const [article, setArticle] = useState<Article | null>(() => getCachedArticle(slug));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedArticle(slug);
    if (cached) {
      setArticle(cached);
      setError(null);
    } else {
      setArticle(null);
      setError(null);
      void fetchArticle(slug)
        .then((data) => {
          if (!cancelled) setArticle(data);
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : "Failed to load");
          }
        });
    }
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const toc = useMemo(
    () => (article ? buildToc(article.markdown) : []),
    [article],
  );

  const index = orderedSlugs.indexOf(slug);
  const prev = index > 0 ? orderedSlugs[index - 1] : null;
  const next =
    index >= 0 && index < orderedSlugs.length - 1
      ? orderedSlugs[index + 1]
      : null;

  // Background prefetching of next chronological article
  useEffect(() => {
    if (next) {
      prefetchArticle(next);
    }
  }, [next]);

  const markRead = async () => {
    setSaving(true);
    try {
      await updateArticle(slug, { read: true });
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return <p className="muted">Could not load article: {error}</p>;
  }
  if (!article) {
    return <p className="muted">Loading article…</p>;
  }

  const isRead = Boolean(progress.articles[slug]?.read);

  return (
    <div className="article-layout flash">
      <aside className="toc">
        <h3>On this page</h3>
        {toc.length === 0 ? (
          <p className="muted">No sections</p>
        ) : (
          <ul>
            {toc.map((item) => (
              <li key={item.id} style={{ paddingLeft: item.level === 3 ? "0.75rem" : 0 }}>
                <a href={`#${item.id}`}>{item.text}</a>
              </li>
            ))}
          </ul>
        )}
      </aside>
      <article className="reader">
        <div className="crumb">
          {article.pillar.replace(/^\d+-/, "")} / {article.path}
        </div>
        <div className="prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]}>
            {article.markdown}
          </ReactMarkdown>
        </div>
        <div className="article-actions">
          <button className="btn secondary" disabled={saving || isRead} onClick={() => void markRead()}>
            {isRead ? "Marked as read" : "Mark as read"}
          </button>
          <Link className="btn" to={`/article/${slug}/practice`}>
            Start practice
          </Link>
        </div>
        <div className="pager">
          {prev ? <Link to={`/article/${prev}`}>← Previous</Link> : <span />}
          {next ? <Link to={`/article/${next}`}>Next →</Link> : <span />}
        </div>
      </article>
    </div>
  );
}
