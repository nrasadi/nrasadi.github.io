---
title: Resources
layout: full_width
seo_title: "Open-Source Tools for Research and Teaching | Navid Asadi"
description: "Open-source software and free browser tools by Navid Asadi: container image updates, Kubernetes autoscaling, TinyML, plus a paper deadline tracker and grading sheets."
---

<div class="page-prose resource-list" markdown="1">

## Research software

### MitraFSnap

Container images for large ML artifacts that a running container can update in place, without a restart.
{: .resource-desc}

[Project page](https://mitrafsnap.github.io), [code](https://github.com/mitrafsnap), [live demo](https://github.com/mitrafsnap/demo), [paper]({{ '/publication/mitrafsnap' | relative_url }})

### Nakhoda

A Kubernetes autoscaler that adds replicas on the fastest signal available and removes them based on the work on its pods.
{: .resource-desc}

[Project page](https://nakhodahpa.github.io), [local demo](https://nakhodahpa.github.io/demo/)

### 2DFS

On-demand container partitioning that ships only the part of an image a node needs, such as one slice of a split model.
{: .resource-desc}

[Project page](https://2dfs.github.io), [builder](https://github.com/2DFS/2dfs-builder), [registry](https://github.com/2DFS/2dfs-registry), [paper]({{ '/publication/2dfs' | relative_url }})

### tinyGist

Decentralized federated learning on microcontrollers that exchange only the most useful parts of their models.
{: .resource-desc}

[Project page](https://tinygist.github.io), [code](https://github.com/TinyGist/tinyGist), [paper]({{ '/publication/tinygist' | relative_url }})

### Smaller projects

- [split-keras-tensorflow-model](https://github.com/nrasadi/split-keras-tensorflow-model) splits a Keras model into submodels for split computing.
- [Variant Parallelism](https://github.com/scalable-ml/variant-parallelism) and [FullPack](https://github.com/EfficientDNN/FullPack), code for the [variant parallelism]({{ '/publication/variant-parallelism' | relative_url }}) and [FullPack]({{ '/publication/fullpack' | relative_url }}) papers.
- [glucometer-reading](https://github.com/nrasadi/glucometer-reading) and its [dataset](https://github.com/nrasadi/glucometer-dataset), from the [glucometer readout paper]({{ '/publication/glucometer-ensemble' | relative_url }}).
- [global-state-snapshot](https://github.com/nrasadi/global-state-snapshot), the Chandy-Lamport snapshot algorithm on a small distributed bank.
- [API-Load-Testing-Tool](https://github.com/nrasadi/API-Load-Testing-Tool), a small HTTP load generator in Python.

## Browser tools

These run in the browser, need no account, and keep data on your device.

### Paper Deadline Tracker

Track conference deadlines, notifications, and dates in a table and a timeline, with CSV and calendar export.
{: .resource-desc}

[Open the tracker]({{ '/resources/paper_deadline_tracker' | relative_url }}), [open it with example data]({{ '/resources/paper_deadline_tracker?example' | relative_url }}) (real conference dates, made-up notes), [example CSV]({{ '/resources/paper_deadline_tracker/example.csv' | relative_url }})

### Thesis Evaluation Sheet

Grade a BSc or MSc thesis on weighted criteria and export the result to PDF. Use "Save Data" before closing the tab and "Import Data" to continue later.
{: .resource-desc}

[Open the sheet]({{ '/resources/thesis_evaluation_sheet' | relative_url }}), [example PDF]({{ '/resources/thesis_evaluation_sheet/evaluation_example.pdf' | relative_url }}), [example data]({{ '/resources/thesis_evaluation_sheet/evaluation_example.json' | relative_url }})

### Poster Session Evaluation Sheet

Grade student posters on four weighted criteria while you walk around, then export all evaluations to one PDF. A printable version with a grading guide is linked in the form.
{: .resource-desc}

[Open the sheet]({{ '/resources/poster_evaluation_sheet' | relative_url }}), [example PDF]({{ '/resources/poster_evaluation_sheet/evaluation_example.pdf' | relative_url }}), [example data]({{ '/resources/poster_evaluation_sheet/evaluation_example.json' | relative_url }})

</div>

{% include subscribe-box.html %}
