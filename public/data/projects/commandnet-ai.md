# CommandNet AI: Supply-chain Intelligence

A multi-agent platform that lets supply-chain teams ask questions in plain language and simulate "what if" scenarios before a delay turns into a loss.

## The problem

Supply-chain teams find out about delays after the fact. By the time a late shipment shows up in a report, the financial damage is already done, and analysing a new order against current commitments takes manual work.

## What I built

- A **multi-agent system on LangGraph** with specialised agents for answering questions about orders and for running what-if simulations.
- **Real-time Q&A**: ask about orders, suppliers or timelines and get an answer grounded in the company's own data, using **RAG** over **PostgreSQL (PGvector)**.
- **What-if scenario simulation**: test a change (a delayed supplier, a new order) and see its effect before committing.
- **Instant analysis on new orders** as they arrive.
- A **FastAPI** service on **Azure AI Services** and the **OpenAI API**, shipped in **Docker**.

## Results

Teams could act on a risk **before** delays occurred, rather than after, which is how the platform helped prevent financial losses.

## My role

Sole AI engineer: architecture, agent design, backend and deployment.

## Stack

Multi-Agent Systems, LangGraph, FastAPI, OpenAI API, PostgreSQL (PGvector), RAG, Azure AI Services, Docker, Python.
