---
title: "MitraFSnap: In-Place Container Updates for Large ML Models"
description: "At SOSP 2026 we present MitraFSnap. It builds, lazily pulls, and updates large model images in place, up to 85.9× faster than replacing the container."
date: 2026-10-06
categories:
  - Paper
tags: [Containers, Model Serving, Lazy Loading, Live Updates, OCI Images]
paper_slug: mitrafsnap
photo:
  link: /statics/photos/posts/mitrafsnap.svg
  alt: "A smiling container keeps handing answers to its users while a crane lowers a new glowing layer into a free slot in its back"
visible: true
---

A container serves a language model. The team fine-tunes the weights and wants the update online. The serving code is the same, and so are the libraries. Yet the usual path stops the container, pulls a fresh image, starts it again, and loads the model from scratch. For a model of several gigabytes, users wait a long time for a change that touched one file.

[Our poster at ACM SOSP 2026](/publication/mitrafsnap), titled "Build Less, Pull Less, Restart Never", presents MitraFSnap, a system that removes this restart. It is joint work with Bohdan Garchu, Giovanni Bartolomeo, Jörg Ott, and Wolfgang Kellerer.

## Three phases, three partial fixes

A model image passes through three phases on its way to production. It is built, it is pulled by a worker, and later it is updated. Existing tools fix one phase at a time.

Our earlier work on 2DFS fixed the build. As described in [the ATC 2025 post](/ml_systems/2DFS-On-Demand-Container-Partitioning-for-ML), 2DFS places files in independent *allotments* on a two-dimensional grid. Allotments build in parallel and cache separately, and a worker can ask the registry for a subset of them. However, the worker still downloads its selected allotments completely before the container starts. An update still replaces the container.

eStargz, from the containerd project, fixes the pull. It makes each layer seekable, so the runtime fetches only the chunks that the application reads. This is called lazy loading. eStargz itself works on normal layers, though. It has no independent build or partitions, and it needs an extra compression pass after the build. That step multiplies the build time.

Teams often step around all of this. They keep large files outside the image, in object storage or an MLOps pipeline. That adds operational work in multi-cloud and edge settings, and the image is no longer a complete, versioned record of what runs.

Our aim was one system that is fast in all three phases and produces a portable image in the OCI standard format.

## How MitraFSnap works

MitraFSnap has three parts. The builder extends the 2DFS builder. While it compresses each allotment, it also writes a table of contents (TOC) that lists every file, its chunks, and their digests. It adds prefetch hints, so a worker knows which data it needs at startup. The registry serves the selected partition as ordinary OCI layers that carry these hints.

On the worker, our snapshotter plugs into containerd. It eagerly prefetches the selected partition, so the application starts quickly, and it streams the rest of the files when the application reads them. The new capability is the in-place refresh. When a new version arrives, the snapshotter compares the old and the new TOC, fetches the changed chunks, and updates the mounted layer behind the running container. The container keeps serving requests while the update is applied in the background, with a short I/O slowdown and no downtime.

Any OCI runtime can still pull and run these images. Runtimes with our snapshotter add lazy loading and live refresh on top.

## What the poster reports

We compare MitraFSnap with Docker, eStargz, and 2DFS on three language models (OpenLLaMA 3B, Qwen3.5 9B, and Gemma-4 31B) and on a bundle of video analytics models, in the cloud and on constrained edge machines. The poster shows a subset of these results.

For Qwen3.5 9B, our build takes roughly 75 to 95 seconds across split settings. Docker needs 180 to 580 seconds, and eStargz 175 to 305. Our builds stay close to 2DFS or beat it.

The pull keeps the benefit of lazy access. When Qwen reads a quarter of its model, pull and first access finish in about 25 seconds. Docker needs roughly 67 seconds and 2DFS 66, while eStargz is close to our result.

The largest gain comes from updates. Replacing the container dominates the update time of all baselines. Our in-place refresh cuts the update latency by 57.5 to 62.5× against the manual eStargz path and by 69.2 to 85.9× against the full OCI path.

MitraFSnap continues the container story that began with [our EuroSys poster on two-dimensional images](/ml_systems/Beyond-Layers-Container-Registries-for-Files). In our [cost and latency study](/ml_systems/Edge-or-Cloud-for-Computer-Vision-Cost-and-Latency), edge deployments reached about 40% lower latency than the cloud. They are a natural home for such updates. The [project page](https://mitrafsnap.github.io) has more details, and the code is on [GitHub](https://github.com/mitrafsnap).
