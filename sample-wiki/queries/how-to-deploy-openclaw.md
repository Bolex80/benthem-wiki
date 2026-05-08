---
title: How to deploy OpenClaw
description: Step-by-step deployment guide
---

# How to Deploy OpenClaw

## Prerequisites

- Node.js 20+
- A running LLM endpoint (Ollama, OpenAI, etc.)

## Steps

1. Install OpenClaw: `npm install -g openclaw`
2. Initialize: `openclaw init`
3. Configure your LLM provider in `config.yaml`
4. Start the gateway: `openclaw gateway start`

## Docker Deployment

```yaml
services:
  openclaw:
    image: openclaw/openclaw:latest
    volumes:
      - ./config:/root/.openclaw
    ports:
      - "3000:3000"
```

See [[docker-vs-bare-metal]] for deployment approach trade-offs.