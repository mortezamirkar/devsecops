# DevSecOps Learning Lab — Design Spec

**Date:** 2026-09-28  
**Status:** Approved

## Goal

A personal reading + practice lab for learning the OWASP DevSecOps Guideline. Markdown in `current-version/` remains the source of truth and is not rewritten.

## Decisions

- Custom Vite + React + TypeScript app in `web/` with a tiny Express progress API in `api/`
- Guided local labs (commands run on the learner’s machine); quizzes and checklists in the UI
- Progress stored via a simple backend with **no sign-in** (single-user JSON file on a Docker volume)
- `docker-compose.yml` using `docker.arvancloud.ir` for images and `https://package-mirror.liara.ir/repository/npm/` for npm
- Full article reader for all topics; authored practices for Intro + core Process topics; stubs elsewhere

## Architecture

- `web` serves the learning UI and loads articles from a read-only mount of `current-version/`
- `api` exposes `GET/PUT /api/progress` and `PATCH /api/progress/:slug`, persisting to `/data/progress.json`
- Practice content lives in `web/content/practices/*.json` plus `web/content/curriculum.json`

## Pages

| Route | Purpose |
|-------|---------|
| `/` | Landing: brand DevSecOps Lab, CTA, overall progress |
| `/learn` | Guided timeline path |
| `/article/:slug` | Markdown reader, mark read, start practice |
| `/article/:slug/practice` | Checklist, quiz, local lab steps |
| `/progress` | Dashboard and resume |

## Visual direction

Calm field-guide aesthetic: warm off-white paper, deep ink text, single teal/forest accent. Timeline learning path (not card grids). Source Serif 4 + IBM Plex Sans. Light motion for progress and quiz feedback only.

## Out of scope (v1)

Auth, multi-user, in-browser terminals, editing guideline markdown, full practice coverage for every article, production/OWASP publish.
