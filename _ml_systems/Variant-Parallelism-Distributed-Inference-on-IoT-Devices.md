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

A typical home today has a TV box, a smart speaker, a camera at the door, and a tablet on the sofa. For long stretches of the day, these devices sit idle. Suppose the camera needs to recognize what is in a single frame, quickly, and the model is too slow for the camera alone. The devices around it could help, if there were a good way to share one model among them.

Two answers were common. Model parallelism cuts the network into slices and places them on different devices, so the devices must pass intermediate tensors to one another. These tensors can be far larger than the input image, and on a home network the transfer can take longer than the computation. Class parallelism splits the model by class, so a device scores a few classes and the number of devices is bounded by the number of classes. Both designs share a weakness. If one device is busy or offline, the final answer is lost.

In [our paper](/publication/variant-parallelism) in the IEEE Internet of Things Journal, written with Maziar Goudarzi, we propose a third option that we call variant parallelism (VP).

## Many small models instead of one cut model

The two earlier designs work top-down. They take one model and break it into parts. We work bottom-up instead. Starting from a base model (MobileNetV2 in our experiments), we generate several lighter variants and place one per device. Every variant is a complete classifier for all classes, so it can answer alone.

To make the variants light and different from one another, we change three things. The variants read the image at different input resolutions, from 96 up to 320 pixels on a side. We make the network narrower by a factor of 2.85 (2 for ImageNet). We also shrink the last layers in proportion to the input size and swap a few slow operations for faster ones. We train the variants together, and this is cheap because the data pipeline runs once for all of them.

At inference time, a master device sends the image to the workers and waits for a fixed window. A worker returns its top-k classes with their scores, a handful of numbers. The master rescales the scores by the capacity of the variant that sent them and averages them. The aggregation step has no trainable parameters, so it accepts any subset of answers. In the same spirit, the [phone and cloud models that read glucometer screens](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud) merged two independent models and fell back to one of them when the other did not respond.

## Faster, smaller, and still answering when devices drop out

We evaluated VP on six image datasets, among them MNIST, CIFAR-10, and Food-101, and measured latency with TFLite on a mid-range tablet. Compared with MobileNetV2, our variants have 5.8 to 7.1 times fewer parameters and need 4.3 to 31 times fewer multiply-accumulate operations. Response time on a single image drops by 2.5 to 13.2 times, at comparable or higher accuracy. When we add a round-trip time of 2 ms for a home network with a star topology, the estimated speedup is 2.4 to 10.7 times.

Sending top-k results instead of full score vectors shrinks a worker's output by up to ten times, for less than half a percent of accuracy.

Fault tolerance comes from the design itself. With n workers, VP still returns a prediction when n-1 of them fail. Accuracy then degrades gracefully as variants go missing, down to the accuracy of the weakest variant alone. Both earlier designs give no prediction at all in that situation.

We also compared VP with sensAI, a recent class parallelism method. sensAI reports about a 2 times speedup with ten devices. VP reaches roughly 2.5 to 3.2 times with about half as many devices, although the two setups differ, so the comparison is approximate.

## What we learned

Ensembles are usually seen as a way to gain accuracy at extra cost. Here, the ensemble pays for itself, because the members are small enough to run fast on modest devices and the group recovers the accuracy they gave up. One question stayed open for us. Variants with the same size and architecture tend to make the same mistakes, so they add little to one another. This suggests that variety among the variants matters as much as their number.
