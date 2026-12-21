---
title: "Beyond Layers: Shipping ML Model Splits Through Container Registries"
description: "Our EuroSys 2025 poster adds a two-dimensional layer to container images. Builds of split models run 55.9× faster than with Docker."
date: 2025-04-15
categories:
  - Paper
tags: [Containers, Split Computing, Edge Computing, ML Systems]
paper_slug: beyond-layers
photo:
  link: /statics/photos/posts/beyond-layers.svg
  alt: "A container ship carries a grid of colored crates on two flat layers, and a crane lowers two crates to small boards on the dock"
visible: true
---

Container images have become the default way to ship software, from the cloud to small edge devices. An image is a stack of layers, where each layer stores the file changes on top of the layer below it and is identified by a hash of its content. This design works well for code and libraries. It works poorly for large files such as model weights or hardware drivers, because if a lower layer changes, the hashes of all layers above it change as well and the builder has to redo them.

[Beyond Layers: Container Registries for Files Distribution and On-Demand Image Partitioning](/publication/beyond-layers), ACM EuroSys 2025 (poster, Best Poster Award)
{: .download}

This is joint work with Giovanni Bartolomeo (we share first authorship), Wolfgang Kellerer, Jörg Ott, and Nitinder Mohan.

## Where layers get in the way

Split computing makes the problem larger. Here a model is divided into parts that run on different devices, as in our [variant parallelism work](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) on IoT devices. Take ten Raspberry Pi boards that share one vision model, one piece per board. Every piece needs its own image. A device with more memory may want three parts in one image and a smaller one only a single part, so the number of useful combinations grows quickly. When the model is retrained and two pieces change, the developer rebuilds the images, pushes them to a registry, and waits, and the next retraining round starts the same work again.

In practice, teams often give up and download weights at startup or mount them from shared volumes. At the edge, both options are hard to cache and need manual setup. Container registries, on the other hand, are very good at one thing. They store content by its digest and serve it to any runtime.

The question we ask is: _Is there a way to keep what registries do well and still ship model splits without rebuilding one image per split?_
{: .info}

## A second dimension inside the image

Our system, 2DFS, adds a new layer type called `2dfs.field`. A field is a grid of *allotments*, where an allotment is an independent piece of the filesystem that holds one or more files, for example the weights of one model split. Allotments do not depend on each other. For this reason, the builder creates them in parallel and caches them separately, and a change in one allotment leaves the hashes of the others intact.

Developers describe the grid in a short JSON file in which each entry names a source file, a destination path, and a row and column. It replaces the `ADD` lines of a Dockerfile, so there is little new to learn.

The registry does the second half of the work. A client asks for a part of the grid by adding coordinates to the image tag, such as `image:tag--1.0.2.1`, and the registry selects those allotments and flattens them into normal OCI layers. OCI is the open standard for container images, and therefore Docker, containerd, and other runtimes pull the result without any change.

## Results

We compared 2DFS with Docker on split versions of MobileNetV2, ResNet50, and EfficientNet-V2L. The poster reports three results.

- For MobileNetV2 with ten splits, we build a single 2DFS image, while Docker needs up to ten images. On average, the 2DFS build is 55.9× faster.
- When we replace part of the model, 2DFS rebuilds on average 25× faster. The gap peaks at 75× when the changed layers sit at the bottom of the Docker image, which is its worst case.
- A partition that the registry cuts on demand downloads in about the same time as a prebuilt Docker image, with an average extra delay of 20 ms.

The speed comes from two sources. Allotments build in parallel, and the builder copies far fewer files than a Docker build does. Partitioning at the registry is cheap as well, since it changes the image index and leaves the stored data as it is.

Fast rebuilds matter because retraining happens often in practice. Our [HYPA autoscaler](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling), for example, retrains its own predictor whenever request patterns drift, and such updates should reach the cluster within seconds. A poster has limited room, so I will write more about the full system once the longer paper is out. Until then, the code is on [GitHub](https://github.com/2dfs), and the [project page](https://2dfs.github.io/) explains the image format and the tools.
