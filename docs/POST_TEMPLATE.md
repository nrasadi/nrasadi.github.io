# Template for a new ML ∪ Systems post

Copy the block below to `_ml_systems/<Search-Intent-Title>.md`. The file name becomes the URL
(`/ml_systems/<file-name>`), so use the words people search for, joined by hyphens.
For a short note (100 to 300 words), use `_notes/<slug>.md` with the same front matter minus `tldr`.

```markdown
---
title: "How Much Bandwidth Does Decentralized Federated Learning Need on Microcontrollers?"
description: "140 to 155 characters. Concrete answer plus the setting, e.g. what we measured, on which devices, and the main number."
date: 2027-01-15
last_modified_at: 2027-01-15
categories:
  - Paper            # Paper, Talk, Tutorial, Benchmark, or Note
tags: [Decentralized Federated Learning, Microcontroller, Communication Efficient]
paper_slug: tinygist # slug of a file in _publications; adds a citation card and links the paper page back here
tldr: "Two or three plain sentences that answer the title question with the key number. This text is shown above the article."
photo:
  link: /images/ml_systems/<file>.png   # optional, 1200x630 works for social cards too
  alt: "What the figure shows, in words"
  caption: "Figure source or short caption"
image: /images/ml_systems/<file>.png    # optional social card image
visible: true
---

Opening paragraph: the concrete problem in two or three sentences. Name the system, paper, and setting explicitly (no "it" chains).

## What problem does <method> solve?

A self-contained answer of 40 to 60 words that still makes sense if quoted alone. Name the method, the setting, and the number.

Deeper explanation, figures, and caveats follow.

## How does <method> compare with <baseline>?

40 to 60 word direct answer first.

| Method | Accuracy (%) | Traffic per round (KB) | Time to target (min) |
|---|---|---|---|
| Full-model gossip | [value] | [value] | [value] |
| <method> | [value] | [value] | [value] |

Source: Table N of the paper. Copy numbers only from the paper or your own measurements.

## When should you use it, and when not?

40 to 60 word direct answer first.

## How to reproduce

```bash
git clone https://github.com/<owner>/<repo>
cd <repo> && pip install -r requirements.txt
python run.py --config configs/<file>.yaml
```

{% include paper-callout.html slug="tinygist" %}
```

Checklist before publishing:

- The title answers a question someone would type into a search box or ask an assistant.
- Each `##` section opens with a direct answer of 40 to 60 words.
- Every number has a source (paper table or your measurement).
- `paper_slug` is set if the post is about one of your papers.
- `last_modified_at` changes when you update the post.
- Link to one or two related posts or papers in the text.

The layout adds the byline, dates, reading time, table of contents, copy buttons, related posts and papers, and the subscribe box. Do not add them by hand.
