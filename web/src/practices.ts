import type { Practice } from "./types";

const loaders = import.meta.glob("../../content/practices/*.json") as Record<
  string,
  () => Promise<{ default: Practice }>
>;

const cache = new Map<string, Practice>();

export async function fetchPractice(slug: string): Promise<Practice> {
  if (cache.has(slug)) return cache.get(slug)!;

  const key = `../../content/practices/${slug}.json`;
  const loader = loaders[key];
  if (!loader) {
    const fallback: Practice = {
      slug,
      stub: true,
      checklist: [],
      quiz: [],
      lab: null,
    };
    cache.set(slug, fallback);
    return fallback;
  }

  try {
    const mod = await loader();
    const data = (mod && "default" in mod ? mod.default : mod) as Practice;
    cache.set(slug, data);
    return data;
  } catch (err) {
    console.error(`Failed to load practice for ${slug}:`, err);
    return {
      slug,
      stub: true,
      checklist: [],
      quiz: [],
      lab: null,
    };
  }
}

export function getCachedPractice(slug: string): Practice | null {
  return cache.get(slug) || null;
}
