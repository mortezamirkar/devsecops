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

export function fetchArticles() {
  return request<{ articles: ArticleMeta[] }>("/api/articles");
}

export function fetchArticle(slug: string) {
  return request<Article>(`/api/articles/${encodeURIComponent(slug)}`);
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
