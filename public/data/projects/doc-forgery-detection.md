# Document Forgery Detection: Ministry of Education

An agentic platform that checks documents for tampering and shows exactly **where** a document has been altered.

> Built for the UAE Ministry of Education. The system and its data are confidential, so this page covers the approach, not the documents.

## What I did

I led this project end to end.

- **Research and modelling:** I researched and developed an ML/DL **segmentation model** that pinpoints the tampered regions of a document, rather than only returning a yes/no verdict.
- **Platform:** I made the whole platform **agentic**, so verification runs as an orchestrated workflow around the model instead of a single manual step.

## Why segmentation

A binary "forged / genuine" label is hard to act on and hard to defend. Localising the altered region gives a reviewer something concrete to check, and makes the model's decision explainable.

## Stack

PyTorch, Image Segmentation, Deep Learning, LangGraph, FastAPI, Python.
