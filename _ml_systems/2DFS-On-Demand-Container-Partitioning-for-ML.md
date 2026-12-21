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

Video analytics systems that retrain their object detector on live data can produce a new model every 30 seconds or even sooner. Suppose each version ships inside a container image. On a server, rebuilding such an image for ResNet50 takes between 6 and 20 seconds, depending on which layer changed. A large share of the time between two updates then goes to packaging, before a single frame reaches the new model.

[Our paper at USENIX ATC 2025](/publication/2dfs) addresses this gap. Giovanni Bartolomeo and I are joint first authors, together with Wolfgang Kellerer, Jörg Ott, and Nitinder Mohan. In [an earlier post](/ml_systems/Beyond-Layers-Container-Registries-for-Files) we described the first version of the idea, shown as a poster at EuroSys. The ATC paper presents the complete system and a much larger evaluation.

## The cost of one image per split

Two trends meet here. First, models are often divided across several devices, a technique called split computing. Our [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) spreads a model over IoT devices in a related way. Second, small models need frequent retraining. Compact networks, such as the quantized ones we ran on CPUs with [FullPack](/ml_systems/FullPack-Sub-Byte-Quantized-Inference-on-CPUs), adapt less easily when the input data drifts.

Standard container images handle both trends badly. A model with *n* parts has 2<sup>n</sup> possible subsets, and a device may need any of them. Building them all is out of the question. Even one image per part is slow. For EfficientNet-V2L, Docker needs close to 82 seconds for one image and about 243 seconds when it builds 82 images, one per split.

## How 2DFS is built

2DFS keeps the usual layers for code and libraries and adds one layer of a new type, the `2dfs.field`. The field is a sparse grid of *allotments*. Each allotment holds a set of files, say the weights of one split, under its own hash.

Around this format we built a builder, a registry, and a cache hierarchy. Our builder, a command line tool called `tdfs`, reads a JSON descriptor that places files on the grid. It does not start a build container, because a field holds static files. Instead, it compresses and hashes the allotments in parallel and keeps them in a cache hierarchy, so unchanged allotments come straight from the cache. Our registry stores the field and cuts partitions on request. The client names the allotments it wants in the image tag. The registry then rewrites the image manifest so that the selected allotments appear as normal OCI layers. Any container runtime pulls this result without changes.

## Fourteen models, ten Raspberry Pis

We tested 14 models for object recognition, detection, and segmentation, with 18 to 82 splits per model. Builds ran on a server with two 16-core AMD EPYC processors. For the edge experiments we used ten Raspberry Pi 4B boards.

When we build one image that contains all splits, 2DFS is on average 16× faster than Docker. The gap grows when Docker has to prebuild one image per split. Here 2DFS is 56× faster on average and up to 120× faster for EfficientNet-V2L with 82 splits. After a model update, 2DFS rebuilds 25× faster on average. In the worst case for Docker, when the changed layers are at the bottom of the image, the factor reaches 75×. For ResNet50, this means 1 to 1.5 seconds instead of 6 to 20. Partitioning at the registry adds about 20 ms to a download.

The builder pays for this speed with higher CPU usage while it runs, since it works on many allotments at once. It finishes so much earlier that its total CPU time is still lower than Docker's.

On the Raspberry Pi cluster, we split MobileNetV2 over one to ten boards. Throughput rose from below 1.3 to 7.6 requests per second, because each board handled a smaller part of the model. For 2DFS, a board that joins simply requests its partition from the registry. Docker needed 55 images for the same experiment.

## Not only for models

The same grid works for any large file that changes on a separate schedule. Container images often carry drivers and binaries for several platforms, and one changed driver invalidates the cache of the whole image. With 2DFS, each binary can live in its own allotment.

2DFS is open source. An overview lives on the [2DFS website](https://2dfs.github.io/), the [code](https://github.com/2dfs) is on GitHub, and a recorded talk is linked from the paper page.
