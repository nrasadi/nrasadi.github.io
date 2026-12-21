---
title: "2DFS: On-Demand Container Partitioning for Distributed ML Models"
description: "At USENIX ATC 2025 we present 2DFS, a container image format for split ML models. Over 14 models, it builds images up to 56× faster than Docker."
date: 2025-07-29
categories:
  - Paper
tags: [Containers, Distributed ML, Split Computing, OCI Images, Edge Computing]
paper_slug: 2dfs
photo:
  link: /statics/photos/posts/2dfs.svg
  alt: "A smiling cabinet with a grid of drawers stands next to three small boards that carry the drawers they need, with a stopwatch above"
visible: true
---

A few months ago, [I wrote about](/ml_systems/Beyond-Layers-Container-Registries-for-Files) the first version of 2DFS, which we showed as a poster at EuroSys. The full paper is now out at USENIX ATC, with the complete system and a much larger evaluation. Giovanni Bartolomeo and I are joint first authors, together with Wolfgang Kellerer, Jörg Ott, and Nitinder Mohan.

[On-Demand Container Partitioning for Distributed ML](/publication/2dfs), USENIX ATC 2025
{: .download}

Two trends meet in this work. First, models are often divided across several devices, a technique called split computing, and our [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) spreads a model over IoT devices in a related way. Second, models need frequent retraining. Video analytics systems that retrain their object detector on live data can produce a new model every 30 seconds or even sooner, and compact networks, such as the quantized ones we ran on CPUs with [FullPack](/ml_systems/FullPack-Sub-Byte-Quantized-Inference-on-CPUs), adapt less easily when the input data drifts.

Standard container images handle both trends badly. On a server, rebuilding an image for ResNet50 takes between 6 and 20 seconds, depending on which layer changed, and with a new model every 30 seconds a large share of that time goes to packaging. A model with *n* parts also has 2<sup>n</sup> possible subsets, and a device may need any of them. Building all of them is out of the question, and even one image per part is slow. For EfficientNet-V2L, Docker needs close to 82 seconds for one image and about 243 seconds when it builds 82 images, one per split.

The question we ask is: _How can container images carry many model splits so that building, updating, and pulling any subset of them stays fast, without breaking compatibility with existing runtimes?_
{: .info}

## How 2DFS is built

2DFS keeps the usual layers for code and libraries and adds one layer of a new type, the `2dfs.field`. The field is a sparse grid of *allotments*, and each allotment holds a set of files (say, the weights of one split) under its own hash.

Around this format we built a builder, a registry, and a cache hierarchy. The builder is a command line tool called `tdfs` that reads a JSON descriptor placing files on the grid. Since a field holds static files, it does not start a build container. It compresses and hashes the allotments in parallel instead, and keeps them in the cache hierarchy, so unchanged allotments come straight from the cache. Our registry stores the field and cuts partitions on request. The client names the allotments it wants in the image tag, and the registry rewrites the image manifest so that the selected allotments appear as normal OCI layers. Any container runtime pulls this result without changes.

## Results

We tested 14 models for object recognition, detection, and segmentation, with 18 to 82 splits per model. Builds ran on a server with two 16-core AMD EPYC processors, and for the edge experiments we used ten Raspberry Pi 4B boards.

When we build one image that contains all splits, 2DFS is on average 16× faster than Docker. If Docker has to prebuild one image per split, the gap grows to 56× on average and up to 120× for EfficientNet-V2L with 82 splits. After a model update, 2DFS rebuilds 25× faster on average, and in the worst case for Docker (changed layers at the bottom of the image) the factor reaches 75×. For ResNet50, this means 1 to 1.5 seconds instead of 6 to 20. Partitioning at the registry adds about 20 ms to a download.

On the Raspberry Pi cluster, we split MobileNetV2 over one to ten boards. Throughput rose from below 1.3 to 7.6 requests per second, because each board handled a smaller part of the model. With 2DFS, a board that joins simply requests its partition from the registry, while Docker needed 55 images for the same experiment.

A few notes about this work:

- The builder pays for its speed with higher CPU usage while it runs, since it works on many allotments at once. It finishes so much earlier that its total CPU time is still lower than Docker's.
- The grid is not limited to models. Container images often carry drivers and binaries for several platforms, and one changed driver invalidates the cache of the whole image. With 2DFS, each binary can live in its own allotment.
- 2DFS is open source. An overview is on the [2DFS website](https://2dfs.github.io/), the [code](https://github.com/2dfs) is on GitHub, and a recorded talk is linked from the paper page.
