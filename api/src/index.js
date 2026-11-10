import cors from "cors";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT || 3001);
const DATA_DIR = process.env.DATA_DIR || path.resolve(__dirname, "../data");
const CONTENT_DIR =
  process.env.CONTENT_DIR || path.resolve(__dirname, "../../current-version");
const PROGRESS_FILE = path.join(DATA_DIR, "progress.json");

const emptyProgress = () => ({ articles: {} });

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readProgress() {
  try {
    const raw = await fs.readFile(PROGRESS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.articles) {
      return emptyProgress();
    }
    return parsed;
  } catch (err) {
    if (err && err.code === "ENOENT") return emptyProgress();
    throw err;
  }
}

async function writeProgress(progress) {
  await ensureDataDir();
  const tmp = `${PROGRESS_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(progress, null, 2), "utf8");
  await fs.rename(tmp, PROGRESS_FILE);
}

async function walkMarkdown(dir, base = dir, list = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkMarkdown(full, base, list);
      continue;
    }
    if (!entry.name.endsWith(".md") || entry.name.toLowerCase() === "readme.md") {
      continue;
    }
    const rel = path.relative(base, full).split(path.sep).join("/");
    const slug = entry.name.replace(/\.md$/i, "");
    const title = slug
      .replace(/^\d+(-[a-z0-9]+)*-?/i, "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    list.push({
      slug,
      path: rel,
      title: title || slug,
      pillar: rel.split("/")[0] || "other",
    });
  }
  return list;
}

function titleFromMarkdown(markdown, fallback) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/articles", async (_req, res) => {
  try {
    const articles = await walkMarkdown(CONTENT_DIR);
    articles.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
    res.json({ articles, contentDir: CONTENT_DIR });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list articles" });
  }
});

app.get("/api/articles/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const articles = await walkMarkdown(CONTENT_DIR);
    const meta = articles.find((a) => a.slug === slug);
    if (!meta) return res.status(404).json({ error: "Article not found" });
    const fullPath = path.join(CONTENT_DIR, meta.path);
    const markdown = await fs.readFile(fullPath, "utf8");
    res.json({
      ...meta,
      title: titleFromMarkdown(markdown, meta.title),
      markdown,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load article" });
  }
});

app.get("/api/progress", async (_req, res) => {
  try {
    const progress = await readProgress();
    res.json(progress);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to read progress" });
  }
});

app.put("/api/progress", async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || typeof body.articles !== "object") {
      return res.status(400).json({ error: "Expected { articles: {} }" });
    }
    await writeProgress({ articles: body.articles });
    res.json({ articles: body.articles });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save progress" });
  }
});

app.patch("/api/progress/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    if (!slug) return res.status(400).json({ error: "Missing slug" });
    const patch = req.body;
    if (!patch || typeof patch !== "object") {
      return res.status(400).json({ error: "Expected object body" });
    }
    const progress = await readProgress();
    const prev = progress.articles[slug] || {};
    progress.articles[slug] = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await writeProgress(progress);
    res.json(progress.articles[slug]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to patch progress" });
  }
});

await ensureDataDir();
app.listen(PORT, "0.0.0.0", () => {
  console.log(`DevSecOps Lab API listening on :${PORT}`);
  console.log(`Content dir: ${CONTENT_DIR}`);
});
