# CDN Solutions Group: Sales Chat Agent

An internal sales assistant that talks to prospects on the company site, works out what they need, and qualifies the lead before it reaches the sales team.

## The problem

Sales calls were being spent on prospects who were never a fit. Someone had to discover that on the call itself.

## What I built

- A **ReAct agent on LangGraph** that answers questions about the company's services using **RAG** over the company's own material.
- **Intent classification**, so the agent knows whether a visitor is browsing, asking for support or ready to talk to sales.
- **Automated lead qualification** and **integration with the sales team**, so qualified leads are passed on automatically.
- A **FastAPI** backend with **PostgreSQL**, served from **Docker**.

## Results

Fewer **unqualified discovery calls**: the sales team spends its time on prospects who are already qualified.

## My role

Sole AI engineer: design, build and deployment.

## Stack

Python, FastAPI, LangGraph, RAG, OpenAI API, Docker, PostgreSQL.
