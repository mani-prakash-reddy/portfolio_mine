# Document Forgery Detection: Why Localizing Tampered Regions Beats a Yes/No Classifier

"Is this document forged?" sounds like a classification problem, and many first attempts treat it as one: feed in an image, get back *genuine* or *forged*. It is also the wrong place to stop. A reviewer handed a bare "87% forged" has nothing to check, an applicant who disputes the verdict has nothing to look at, and when the model is wrong nobody can tell why.

**Tampered-region localization** frames the problem as segmentation: for every pixel, is it original or altered? The output is a mask that shows *where* a document was edited. That is more useful to humans, easier to audit, and it also tends to be the more honest formulation of the task. This post explains why, what the research landscape looks like (datasets, methods, metrics), the practical pitfalls, and how I approached it in a government document-verification project. I have kept to public research and general lessons, since the project itself is confidential.

> [!SUMMARY]
> - Localization (a **pixel mask**) is **explainable and reviewable**; a binary label is not.
> - Public work centres on the **DocTamper** dataset (about 170,000 document images with pixel-level masks) and methods that combine **visual and frequency (compression) cues**.
> - Training pitfalls: **tiny tampered regions** (class imbalance), **compression and resizing** that erase evidence, and **domain shift** between scans and digital files.
> - New threat: **AI-generated edits**. A 2026 paper reports DocTamper-style detectors degrade on them and that no public benchmark exists yet.
> - A good system **combines signals** and puts the evidence in front of a human.

## What "tampering" means in documents

Document forgery is different from the photo manipulation that most image-forensics research started with. Documents are mostly text on a plain background, and the edits are small and specific:

- **Text replacement or re-typing:** changing a name, an amount, a grade or a date.
- **Splicing:** pasting a region from another document (a stamp, a signature, a block of text).
- **Copy-move:** duplicating a region within the same document.
- **Inpainting or erasure:** removing text and filling the background, increasingly done with generative tools.

A single changed digit can matter more than a whole retouched photograph, and the changed region may be a few dozen pixels in a page of millions. That drives most of the technical difficulty.

## Why a mask beats a label

| | Binary classifier | Localization (segmentation) |
| --- | --- | --- |
| Output | Genuine or forged, plus a score | A per-pixel mask of altered regions |
| Reviewer experience | "Trust the number" | "Look at this highlighted amount" |
| Handling a dispute | Hard to justify | Evidence is visible |
| Small edits in a big page | Easily lost in the global score | The task is *about* small regions |
| Debugging a failure | Opaque | You can see which region fooled it |
| Downstream automation | One decision | Regions can be cross-checked (does the altered field matter?) |

A mask can always be reduced to a document-level decision (any region above a size and confidence threshold means flag it), but a label can never be expanded back into a mask.

## The research landscape

### Datasets

The reference dataset is **DocTamper** (CVPR 2023, from SCUT), built from document images such as contracts, notifications, receipts, invoices, sheets, notes and pages. Reviews describe a full set of about 170,000 images with **pixel-level masks**, with a training set of 120,000 tampered images and test sets covering in-domain data plus two harder cross-domain subsets.

```chart
{
  "title": "DocTamper splits (tampered images)",
  "subtitle": "As described in published reviews of the dataset",
  "max": 120000,
  "data": [
    { "label": "Training set", "value": 120000, "display": "120,000" },
    { "label": "Test set (in-domain)", "value": 30000, "display": "30,000" },
    { "label": "Test set SCD", "value": 18000, "display": "18,000" },
    { "label": "Test set FCD", "value": 2000, "display": "2,000" }
  ],
  "source": "DocTamper (CVPR 2023) and subsequent reviews",
  "note": "Clean images are not included in these counts. Check the dataset paper for exact definitions."
}
```

### Methods

The central observation of the DocTamper line of work is that **pixels alone are not enough**. Edited text leaves traces in the frequency domain: re-saving, resizing and recompressing change the statistics of the image's DCT coefficients, and a pasted region often has a different compression history from the page around it. Several methods therefore process **RGB features and DCT (compression) features in parallel** and fuse them, with architectures ranging from CNNs to transformers. DocForgeNet and FFDN (ECCV 2024) are examples that report strong results on DocTamper, and a 2026 document foundation model, MonkeyOCRv2, reports a pixel IoU around 87% and F1 around 93% on the in-domain test set (self-reported, so compare carefully).

### Metrics

- **Pixel-level IoU and F1** between the predicted and true masks. These are the headline numbers.
- **Document-level metrics** (precision and recall of "this document contains tampering"). These are what the business actually cares about.
- **Cross-domain scores.** In-domain numbers flatter; the harder test sets are closer to production.

## Where it gets hard

**1. Tiny regions, huge background.** Tampered pixels are a tiny fraction of the image, so a model that predicts "nothing is tampered" gets very high pixel accuracy. Use losses designed for imbalance (Dice, focal, or combinations) and judge by IoU or F1, never accuracy.

**2. Evidence destruction.** Screenshots, WhatsApp forwards, re-scans and printing all recompress or resample the image and can wipe the compression traces the detector relies on. Training with realistic **degradation augmentation** (JPEG at various qualities, resizing, blur, noise, re-photographing) is not optional.

**3. Domain shift.** A model trained on clean digital invoices meets phone photos of curled paper, stamps, handwriting and multilingual scripts. Expect the gap, measure it on a held-out domain, and collect samples from your real intake channels.

**4. Rendering and fonts.** In document-specific work, a lot of the signal is typographic: inconsistent fonts, kerning or baseline alignment. Pixel-level models learn some of it, and OCR-based checks can supplement it.

**5. Generative edits.** The newest problem is edits produced by generative tools, which can match fonts and textures convincingly. A 2026 paper on AI-forged documents reports that DocTamper-style detectors degrade on them and notes there is no established public benchmark. If your threat model includes modern tools, you will have to build your own test set and refresh it.

**6. Thresholds and post-processing.** Raw masks are noisy. Practical systems clean them up: threshold, remove tiny blobs, merge nearby regions, and require a minimum region size before raising a flag. These choices set your precision and recall trade-off and deserve proper tuning on validation data.

## Beyond the model: combine signals

A segmentation model is one signal among several. A robust verification pipeline layers them:

```mermaid title="A layered document-verification pipeline"
flowchart LR
  D[Uploaded document] --> M[Metadata and file checks]
  D --> S[Segmentation model: tampered-region mask]
  D --> O[OCR and field extraction]
  O --> X[Consistency checks: values, formats, cross-document facts]
  M --> F[Fusion and decision logic]
  S --> F
  X --> F
  F -->|clear| P[Pass]
  F -->|suspicious| R[Human review with highlighted evidence]
```

- **Metadata and file-level checks:** creation tools, modification history, inconsistent producer strings.
- **The segmentation mask:** where pixels disagree with their surroundings.
- **OCR and semantic consistency:** do the extracted values make sense (totals add up, dates are plausible, identifiers match across documents)?
- **Decision logic and human review:** the mask provides the *evidence* a reviewer can examine quickly instead of re-inspecting the whole page.

## Making the platform agentic

Wrapping the model in an orchestrated workflow is what turns a research model into a verification service: an agent decides which checks to run for each document type, calls the segmentation model, cross-checks extracted fields, assembles the evidence into a case summary, and routes ambiguous cases to a person. That is the same workflow-and-tools pattern as any agentic system, applied to a high-stakes domain where **explainability and an audit trail are requirements, not features**. (For the agent side, see [agentic RAG with LangGraph](/blogs/agentic-rag-langgraph) for the loop-and-cap pattern, and [air-gapped RAG and agents](/blogs/air-gapped-rag-and-agents) for the deployment constraints that often come with this kind of data.)

> [!EXPERIENCE]
> I led a **document forgery detection** project for a government ministry end to end: I researched and developed an ML/DL **segmentation model that pinpoints tampered regions** in documents, and made the entire platform **agentic**. That is also why I think localization is the right framing: in a setting where decisions affect people, the system has to show its work.

## A practical checklist

- Frame it as **segmentation first**; derive the document-level verdict from the mask.
- Use imbalance-aware losses and judge with **IoU and F1**, never pixel accuracy.
- Train with **realistic degradations**; test on **cross-domain** data.
- Build your own **held-out set from real intake channels**, including recent generative edits.
- Tune **thresholds and post-processing** on validation data and record the precision and recall trade-off.
- Combine the mask with **metadata and semantic checks**, and keep a **human in the loop** with highlighted evidence.
- Log every decision so it can be **audited**.

## Frequently asked questions

### What is document tampering localization?

It is the task of predicting, for each pixel of a document image, whether it was altered. The output is a mask showing where the document was edited, rather than a single genuine or forged label.

### What is the DocTamper dataset?

DocTamper is a CVPR 2023 dataset of about 170,000 tampered document images (contracts, invoices, receipts and similar) with pixel-level masks, widely used to train and benchmark tampered-text detectors.

### Why do detectors use DCT or frequency features?

Editing and re-saving an image changes its compression statistics. A pasted or retyped region often has a different compression history from the rest of the page, which frequency-domain features can reveal.

### Can detectors catch AI-generated forgeries?

Not reliably yet. A 2026 paper reports that detectors built for earlier manipulation types degrade on AI-forged documents, and that no public benchmark exists, so you should build and refresh your own test set.

## Further reading

- [DocTamper: Towards Robust Tampered Text Detection in Document Image (CVPR 2023)](https://cvpr.thecvf.com/media/cvpr-2023/Slides/21237.pdf)
- [Efficient Document Tampering Localization with Multi-Level Discrepancy Features and Unified DCT-Quantization Embedding](https://arxiv.org/abs/2606.22285)
- [ForensicHub: A Unified Benchmark and Codebase for All-Domain Fake Image Detection and Localization](https://arxiv.org/abs/2505.11003)
