import type { Article, ArticleMeta, Progress, ArticleProgress } from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// In-Memory Caches for 0ms Navigation
const articleCache = new Map<string, Article>();
let articlesListCache: { articles: ArticleMeta[] } | null = null;

export async function fetchArticles(): Promise<{ articles: ArticleMeta[] }> {
  if (articlesListCache) return articlesListCache;
  const data = await request<{ articles: ArticleMeta[] }>("/api/articles");
  articlesListCache = data;
  return data;
}

export async function fetchArticle(slug: string): Promise<Article> {
  if (articleCache.has(slug)) {
    return articleCache.get(slug)!;
  }
  const data = await request<Article>(`/api/articles/${encodeURIComponent(slug)}`);
  articleCache.set(slug, data);
  return data;
}

export function getCachedArticle(slug: string): Article | null {
  return articleCache.get(slug) || null;
}

export function prefetchArticle(slug: string): void {
  if (!articleCache.has(slug)) {
    void fetchArticle(slug).catch(() => {
      // Background prefetch error ignored
    });
  }
}

export function fetchProgress() {
  return request<Progress>("/api/progress");
}

export function putProgress(progress: Progress) {
  return request<Progress>("/api/progress", {
    method: "PUT",
    body: JSON.stringify(progress),
  });
}

export function patchProgress(slug: string, patch: Partial<ArticleProgress>) {
  return request<ArticleProgress>(`/api/progress/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}
