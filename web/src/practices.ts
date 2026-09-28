import type { Practice } from "./types";

const modules = import.meta.glob("../../content/practices/*.json", {
  eager: true,
  import: "default",
}) as Record<string, Practice>;

const bySlug = new Map<string, Practice>();
for (const practice of Object.values(modules)) {
  if (practice?.slug) bySlug.set(practice.slug, practice);
}

export function getPractice(slug: string): Practice {
  return (
    bySlug.get(slug) || {
      slug,
      stub: true,
      checklist: [],
      quiz: [],
      lab: null,
    }
  );
}
