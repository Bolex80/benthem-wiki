---
title: Agent Frameworks
description: Comparison of AI agent platforms
category: platform
tags: [ai, agents, frameworks]
---

# Agent Frameworks

Overview of AI agent frameworks available today.

## OpenClaw

- Self-hosted, plugin-based
- Multi-channel messaging
- Local LLM support

## LangChain

- Python-based
- Extensive integrations
- Cloud-first design

## AutoGPT

- Autonomous agent loops
- Experimental
- GPT-centric

```python
# Example LangChain usage
from langchain import Agent

agent = Agent.from_config("config.yaml")
agent.run("Summarize the latest news")
```

See [[openclaw]] for details on the OpenClaw platform.