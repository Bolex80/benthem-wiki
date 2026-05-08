# Wiki Frontend

A SvelteKit-powered wiki frontend that renders markdown files with YAML frontmatter from a directory. Built for the Hermes knowledge base.

## Features

- 📄 **Markdown + YAML frontmatter** — Each page is a `.md` file with metadata
- 🔗 **[[wikilinks]]** — Double-bracket links converted to clickable links
- 🔍 **Client-side search** — Full-text search powered by Fuse.js
- 🎨 **Dark theme** — Tailwind CSS dark mode by default
- 📱 **Mobile responsive** — Works great on all screen sizes
- 🖥 **Syntax highlighting** — Shiki-powered code block highlighting
- 🐳 **Docker-ready** — Multi-stage Dockerfile with adapter-node

## Page Types & URL Paths

| Directory       | Type        | URL Path          |
|----------------|-------------|-------------------|
| `entities/`    | Entity      | `/entities/{slug}` |
| `concepts/`    | Concept     | `/concepts/{slug}` |
| `comparisons/` | Comparison  | `/comparisons/{slug}` |
| `queries/`     | Query       | `/queries/{slug}` |
| `index.md`     | Homepage    | `/`                |

## Wiki Content Structure

```
/opt/data/wiki/
├── index.md                    # Homepage
├── entities/
│   ├── openclaw.md
│   └── agent-frameworks.md
├── concepts/
│   └── self-hosting.md
├── comparisons/
│   └── docker-vs-bare-metal.md
└── queries/
    └── how-to-deploy-openclaw.md
```

### Frontmatter

Each markdown file can include YAML frontmatter:

```yaml
---
title: Page Title
description: Short description
category: platform
tags: [ai, agents, self-hosted]
---

# Page Content

Markdown content here with [[wikilinks]].
```

## Development

```bash
# Install dependencies
npm install

# Set wiki directory
export WIKI_DIR=./sample-wiki

# Start dev server
npm run dev
```

## Production Build

```bash
npm run build

# Run with custom wiki directory
WIKI_DIR=/path/to/wiki PORT=3000 node build
```

## Docker Deployment

```bash
# Build and run with docker-compose
docker-compose up -d

# Or build manually
docker build -t wiki-frontend .
docker run -d \
  -p 3000:3000 \
  -v /path/to/wiki:/opt/data/wiki:ro \
  -e WIKI_DIR=/opt/data/wiki \
  wiki-frontend
```

## Environment Variables

| Variable   | Default           | Description              |
|-----------|-------------------|--------------------------|
| `WIKI_DIR` | `/opt/data/wiki`  | Path to wiki content     |
| `PORT`     | `3000`            | HTTP port                |
| `HOST`     | `0.0.0.0`         | Bind address             |
| `NODE_ENV` | `production`      | Node environment         |

## Tech Stack

- **SvelteKit** — Framework with adapter-node for SSR
- **Tailwind CSS v4** — Utility-first styling
- **Shiki** — Syntax highlighting
- **Fuse.js** — Client-side fuzzy search
- **gray-matter** — YAML frontmatter parsing
- **unified/remark/rehype** — Markdown processing pipeline