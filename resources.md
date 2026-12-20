---
title: Resources
layout: full_width
seo_title: "Free Tools for Researchers and Teachers | Navid Asadi"
description: "Free browser tools by Navid Asadi: a paper deadline tracker for conference submissions, and evaluation sheets for theses and poster sessions with PDF export."
---

<div class="page-prose resource-list" markdown="1">

Free tools I built for my own research and teaching. They run in the browser, need no account, and keep your data on your device. I add new ones here as I release them.

## Paper Deadline Tracker

Plan and track conference submissions, deadlines, notifications, and conference dates in a searchable table and timeline.
{: .resource-desc}

- Data is stored in your browser by default. You can also open, create, save, and download CSV files; export calendar events; or download the timeline as a PNG.
- [Open the Paper Deadline Tracker]({{ '/resources/paper_deadline_tracker' | relative_url }}){: .btn .btn-primary target="_blank" rel="noopener"}

## Thesis Evaluation Sheet

An example evaluation sheet for evaluating a thesis. It includes the evaluation criteria and the scoring system, and exports it to a PDF file.
{: .resource-desc}

- There is no backend service. The evaluation sheet is generated on the client side, so if you want to store the data, use the "Save Data" button before closing the tab. The "Import Data" button loads the saved data.
- [Example PDF]({{ '/resources/thesis_evaluation_sheet/evaluation_example.pdf' | relative_url }}) and [example data]({{ '/resources/thesis_evaluation_sheet/evaluation_example.json' | relative_url }})
- [Open the Thesis Evaluation Sheet]({{ '/resources/thesis_evaluation_sheet' | relative_url }}){: .btn .btn-primary}

## Poster Session Evaluation Sheet

A form for grading students who present a published paper as a poster, for example in a seminar poster session. Evaluators rate each poster on four weighted criteria while they walk around, and export all evaluations to one PDF.
{: .resource-desc}

- Entries are kept in the browser while you work, and "Save Data" and "Import Data" move them between devices. A printable paper version with a grading guide is linked at the bottom of the form.
- [Example PDF]({{ '/resources/poster_evaluation_sheet/evaluation_example.pdf' | relative_url }}) and [example data]({{ '/resources/poster_evaluation_sheet/evaluation_example.json' | relative_url }}) (load it with "Import Data")
- [Open the Poster Session Evaluation Sheet]({{ '/resources/poster_evaluation_sheet' | relative_url }}){: .btn .btn-primary}

## Code from my papers

Several papers come with open-source code: [tinyGist]({{ '/publication/tinygist' | relative_url }}) (decentralized federated learning on microcontrollers), [2DFS]({{ '/publication/2dfs' | relative_url }}) (on-demand container partitioning for distributed ML), and the [glucometer readout ensemble]({{ '/publication/glucometer-ensemble' | relative_url }}). Each paper page links to its repository and BibTeX.

</div>

{% include subscribe-box.html %}
