# Call-center Voice Agent Platform

A platform for creating voice agents for call centers, built for UAE government entities.

> The platform is not public, so this page describes my part of it.

## What I built

I'm on the core team, and I built the **connector** and **MCP management layers**, plus the **BYOK** integration for the voice stack.

- **Connector and MCP management:** the layer that lets a voice agent reach an organisation's systems and tools.
- **BYOK for every part of the pipeline:** STT, TTS, LLMs and **real-time speech-to-speech models**, so each deployment brings its own providers and keys.

## Why this design

Call-center customers differ in which speech and language providers they are allowed or prefer to use. Treating each as a swappable component, with its own key, keeps the platform neutral instead of tying it to one vendor.

## Stack

MCP, STT, TTS, Speech-to-Speech, BYOK, Python, FastAPI.
