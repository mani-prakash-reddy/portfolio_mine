# Fine-Tuning Strategies: From LoRA to Full SFT

GPT-4 is incredible. It's also $15 per million output tokens. For high-volume, narrow-domain tasks, a well fine-tuned 7B model beats it on quality and wins on cost. Here's the decision framework.

## When Fine-Tuning Makes Sense

Fine-tuning is the right choice when:

- Your task has a very specific output format or style
- You have domain-specific vocabulary the base model doesn't know well
- You're doing >100K calls/month (cost savings justify the investment)
- Latency is critical (small models are much faster)

It's the wrong choice when:
- You need broad general reasoning
- Your task distribution changes frequently
- You have fewer than a few thousand quality examples

## The Technique Spectrum

```
Fewer params, faster, cheaper ←————————→ More params, slower, better
    LoRA/QLoRA  →  Prefix Tuning  →  Adapter Layers  →  Full SFT
```

**LoRA** modifies only low-rank decomposition matrices added to the base model weights. You train maybe 0.1% of parameters. It's fast, cheap, and surprisingly effective.

**Full SFT** updates all model weights on your dataset. Better ceiling, but requires more data, more compute, and more careful regularization to avoid catastrophic forgetting.

## My Actual Process

For most tasks, I start with LoRA and only escalate to full SFT if LoRA can't close the gap.

```python
from peft import LoraConfig, get_peft_model

config = LoraConfig(
    r=16,           # rank of the decomposition matrices
    lora_alpha=32,  # scaling factor
    target_modules=["q_proj", "v_proj"],  # which layers to adapt
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM"
)

model = get_peft_model(base_model, config)
```

> With r=16 on a 7B model, you're training ~4M parameters instead of 7B. Training time goes from weeks to hours.

## Data Quality Beats Data Quantity

I've seen 500 high-quality examples outperform 50,000 noisy ones. Quality signals I use:

- **Consistency**: would 3 different annotators produce the same output?
- **Diversity**: does the training set cover the full input distribution?
- **Difficulty**: easy examples don't improve the model much — include hard cases

## Evaluating Fine-Tuned Models

Don't use the same eval set as your training data's holdout. Build a **challenge set** — examples specifically designed to probe where the base model fails. If your fine-tuned model improves on the challenge set while not regressing on the standard eval, you have a good fine-tune.

## Cost Reality Check

Fine-tuning a 7B model with QLoRA on an A100 for 3 epochs over 10K examples costs roughly $8-15 on cloud GPUs. A single month of GPT-4 API calls at moderate volume costs 100x that. The math often works out clearly.
