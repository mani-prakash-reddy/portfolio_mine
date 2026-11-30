# Potiki: Pet Insurance Policy & Claims Assistant

A chatbot that answers customers' questions about their pet-insurance policy and claims accurately, and knows when not to answer.

## The problem

Policy documents are long and full of exclusions. Customers who can't find the answer end up contacting support, and a chatbot that answers wrongly about coverage is worse than none.

## What I built

- A **ReAct agent on LangGraph** with **RAG over ChromaDB**, grounded in the policy and claims documents.
- **Reranking** on top of retrieval, so the passages the model sees are the most relevant ones.
- **Guardrails** to keep answers inside what the documents support and to hand off when they don't.

## Results

- A **30% gain in retrieval accuracy** from the reranking-and-guardrails retrieval pipeline.
- **Fewer support escalations**, because customers got correct answers directly.

## My role

Sole AI engineer: retrieval design, agent, guardrails and deployment.

## Stack

Python, LangGraph, ChromaDB, RAG, Reranking, NLP.
