---
title: "Variant Parallelism: Fault-Tolerant CNN Inference on IoT Devices"
description: "Variant parallelism runs small variants of a CNN on nearby IoT devices, with 2.5-13.2x lower response time than MobileNetV2 and no single point of failure."
date: 2023-07-11
categories:
  - Paper
tags: [Distributed Inference, Edge Computing, Ensemble Learning, IoT, Efficient Deep Learning]
paper_slug: variant-parallelism
photo:
  link: /statics/photos/posts/variant-parallelism.svg
  alt: "A smiling screen sends a picture to a speaker, a TV box, and a camera, each with a small brain of a different size. They send back little notes, the screen says cat, and a sleeping lamp with a red cross is not needed."
visible: true
---

A single IoT device is often too slow to run a convolutional neural network (CNN) on its own, even a mobile one. A typical home, however, has a TV box, a smart speaker, a door camera and a tablet, and most of them are idle for long periods of the day. Sharing the inference of one model among them is a natural idea, and two approaches were common for it.

Model parallelism cuts the network into slices and places them on different devices, so the devices must pass intermediate tensors to one another. These tensors can be much larger than the input image, and sending them over a home network can take longer than the computation. Class parallelism splits the model by class, and each device scores a few classes, which bounds the number of devices by the number of classes. Both share a weakness. If one device is busy or offline, the final answer is lost.

[Variant Parallelism: Lightweight Deep Convolutional Models for Distributed Inference on IoT Devices](/publication/variant-parallelism), IEEE Internet of Things Journal
{: .download}

In this paper with Maziar Goudarzi, the question we ask is: _can we distribute inference over nearby devices so that it is fast and still gives an answer when some devices fail?_
{: .info}

## How it works

Both earlier approaches work top-down, that is, they take one model and break it into parts. We go bottom-up and call our approach variant parallelism (VP). Starting from a base model (MobileNetV2 in our experiments), we generate several lighter variants and place one on each device. Every variant is a complete classifier for all classes, so it can answer alone.

To make the variants light and different from one another, we change three things. The variants read the image at different input resolutions, from 96 up to 320 pixels on a side. We make the network narrower by a factor of 2.85 (2 for ImageNet). We also shrink the last layers in proportion to the input size and replace a few slow operations with faster ones. We train the variants together, which is cheap since the data pipeline runs once for all of them.

At inference time, a master device sends the image to the workers and waits for a fixed window. Each worker returns its top-k classes with their scores, just a handful of numbers. The master rescales the scores by the capacity of the variant that sent them and averages them. The aggregation has no trainable parameters, and therefore it accepts any subset of answers. This is close in spirit to our earlier [glucometer reader](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud), where a phone model and a cloud model were merged and the phone answered alone when the cloud did not respond.

## Results

We evaluated VP on six image datasets, among them MNIST, CIFAR-10 and Food-101, and measured latency with TFLite on a mid-range tablet. Compared with MobileNetV2, our variants have 5.8 to 7.1 times fewer parameters and need 4.3 to 31 times fewer multiply-accumulate operations. Response time on a single image drops by 2.5 to 13.2 times, at comparable or higher accuracy. With an added round-trip time of 2 ms for a home network with a star topology, the estimated speedup is 2.4 to 10.7 times. Sending top-k results instead of full score vectors shrinks a worker's output by up to ten times, for less than half a percent of accuracy.

Fault tolerance comes from the design. With n workers, VP still returns a prediction when n-1 of them fail, and accuracy degrades gracefully as variants go missing, down to the accuracy of the weakest variant alone. Model and class parallelism give no prediction at all in that case.

A few notes about this work:

- We also compared VP with sensAI, a recent class parallelism method. sensAI reports about a 2 times speedup with ten devices, and VP reaches roughly 2.5 to 3.2 times with about half as many devices. The setups differ, so the comparison is approximate.
- Ensembles usually buy accuracy with extra compute. Here the members are small enough to run fast on modest devices, and the group recovers the accuracy each of them gave up.
- One question stayed open for us. Variants with the same size and architecture tend to make the same mistakes and add little to one another, so I expect the variety among variants to matter as much as their number. We return to it in [our follow-up paper, VIP](/ml_systems/Making-Model-Variants-Diverse-for-Edge-Ensembles).
- The code is open source. The [project page](https://variantparallelism.github.io) lets you switch devices off in the browser, the [live demo](https://github.com/VariantParallelism/demo) runs seven emulated devices on your computer, and the [artifact guide](https://github.com/VariantParallelism/variant-parallelism/blob/main/ARTIFACT.md) explains how to reproduce the experiments.
