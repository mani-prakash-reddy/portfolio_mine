# Health AI: Voice-enabled Clinic Assistant

A production voice agent that took over appointment booking for clinics, so front-desk staff no longer had to answer every call and no patient call went unanswered.

## The problem

Clinics were booking appointments by hand over the phone. When the desk was busy, calls were missed, and every missed call was a lost or delayed appointment.

## What I built

- A **voice agent on MCP + Gemini Flash Live** that holds a natural, real-time phone conversation with the patient and completes the booking itself.
- **Tool use over MCP**, so the agent acts on the clinic's scheduling data instead of just talking about it.
- A **LangGraph** workflow that keeps the conversation on track and handles the patient-management side as well as booking.
- **Telephony through the Exotel API**, with a **FastAPI** backend, **PostgreSQL (PGvector)** for data and retrieval, and **Vertex AI** for the model layer, all packaged in **Docker**.

## Results

- **Fully replaced** manual appointment booking in the clinics where it runs.
- **Sub-1s response times**, which is what makes a phone conversation feel natural rather than laggy.
- **Zero missed-appointment calls.**

## My role

I was the sole AI engineer: design, development and deployment, end to end.

## Stack

MCP, Gemini Flash Live, LangGraph, FastAPI, PostgreSQL (PGvector), Vertex AI, Python, Docker, Exotel API.
