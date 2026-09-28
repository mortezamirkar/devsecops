# DevSecOps Learning Lab

Personal learning UI for the OWASP DevSecOps Guideline.

## Quick start

Uses ArvanCloud Docker registry and Liara npm mirror (see root `.npmrc` and Dockerfiles).

```bash
docker compose up --build
```

- Lab UI: http://localhost:5173
- Progress API: http://localhost:3001/api/health

Progress is stored in the `progress-data` Docker volume (no sign-in).

## Local development (without Compose)

```bash
# terminal 1
cd api && npm install && DATA_DIR=./data CONTENT_DIR=../current-version npm run dev

# terminal 2
cd web && npm install && npm run dev
```

## Content

- Articles: `current-version/` (unchanged source of truth)
- Learning path: `web/content/curriculum.json`
- Practices: `web/content/practices/*.json`
