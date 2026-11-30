# Air-gapped No-code Agent Builder

A no-code platform that lets UAE government entities build and run AI agents entirely inside their own network, with no dependency on external services.

> Built for UAE government entities. The platform is not public, so this page describes what I built rather than showing screens.

## What I built

I'm part of the core team, and I built the **backend workflow execution engine**.

- **Graph-based workflows** that users compose visually and the engine executes.
- **State-machine** and **multi-agent orchestration** patterns, so a workflow can be a simple pipeline or a team of cooperating agents.
- **BYOK (Bring Your Own Key)** for LLMs, so each entity connects its own models and credentials.
- **Knowledge-base**, **connector** and **MCP management** modules, so agents can use an organisation's documents and systems.

## Why air-gapped matters

Government workloads can't send data to outside services, so the platform is built to run in an isolated, air-gapped environment.

## Stack

LangGraph, MCP, Multi-Agent Systems, State Machines, BYOK, FastAPI, Python.
