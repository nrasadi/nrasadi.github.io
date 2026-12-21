---
title: "Gist: Importance-Based Segmented Federated Learning on Tiny Devices"
description: "Gist lets microcontrollers share their most important model segments with peers, gaining 4-5% accuracy over the best baseline and up to 20% with AdaStair."
date: 2026-01-13
categories:
  - Paper
tags: [Federated Learning, Microcontrollers, Gossip Learning, Model Segmentation, TinyML]
paper_slug: gist
photo:
  link: /statics/photos/posts/gist.svg
  alt: "A board shows its model sorted into three colored rows, rolls a die, and sends a paper plane with the top row to a happy neighbor. A smaller plane with a less important row flies to a second board, and a trophy stands in the corner."
visible: true
---

In decentralized federated learning (DFL), peers train one model together without a server, and on microcontrollers the bottleneck is pretty much always communication. Memory is small, the radio is shared, and sending a full model after every round is expensive. A common way around this is segmentation, where a device sends only one part of its model at a time. In our [work on gossip learning](/ml_systems/Gossip-Learning-on-Microcontrollers), a microcontroller pushed one segment to a couple of peers after each training round, and it picked that segment at random. A random pick, however, treats a weight that barely affects the output the same as one that the model depends on.

[Gist: Optimizing Segmentation for Decentralized Federated Learning on Tiny Devices](/publication/gist), FLEdge-AI workshop at ACM MobiCom 2025 (Best Paper Award)
{: .download}

This paper asks: _If a device can send only a small part of its update, which part should it send, and how should the receiver use it?_
{: .info}

The name says what we do. Devices send the gist of their updates. Our aim was to spend the scarce memory and radio time on the updates that move the model most, and still keep the models of different devices diverse enough.

## How Gist works

Gist combines three mechanisms.

1. After local training, a device sorts its parameters by magnitude and cuts them into segments at percentile thresholds. Magnitude is a cheap stand-in for importance. Parameters below the lowest threshold are not sent at all, which speeds up and steadies training when the data differs from device to device.
2. The device then picks which segment to send, using a softmax over the mean value of each segment as the probability. Important segments travel more often, but the others still circulate.
3. Every message carries the sender's accuracy on a shared test set, and the receiver weights incoming values by this accuracy, so better peers count more. We call this success-based aggregation.

A message holds a small header with the accuracy and a bitmap that marks the positions the values belong to. The receiver puts the values in place, counts how many contributions each position got, and averages them with its own model. On the boards, we wrote this in C on top of the AIfES framework. Received segments are summed into one buffer as they arrive, and therefore memory use stays flat.

## Results

We developed Gist with the [simulation and emulation twins](/ml_systems/Digital-Twins-for-Decentralized-AI-on-Microcontrollers) from our MobiCom poster and then tested it on a cluster of ten ESP32-S3 boards. We trained a fully connected network and LeNet5 on MNIST, and MobileNet on CIFAR-10. A device held 600 images and used 150 of them for training in a run. As baselines, we used centralized averaging, decentralized federated averaging (DFA), a segmented version of DFA with random segments, segmented pulling, and AdaStair.

Across the three setups, Gist reaches 4 to 5% higher accuracy than the best baseline, both during training and after convergence. Combined with AdaStair, our schedule that lowers the learning rate over rounds, the gap grows to up to 20%. On the ten real boards, Gist again gives the best accuracy, on average and at the end of training.

With more devices the difference becomes clearer. On 200 emulated devices, Gist pulls away from the other methods. Success-based aggregation beat plain averaging in our tests, and its advantage showed up after roughly the first 25 rounds.

I find the effect of the number of segments the most interesting part. With two segments, a device sends half of its model each time, and the baselines prefer that. Gist does better with six segments, that is, with smaller and more selective slices. In other words, the importance ranking is what makes small slices worth sending.

Making models cheaper for small hardware is a theme we keep returning to. [FullPack](/ml_systems/FullPack-Sub-Byte-Quantized-Inference-on-CPUs) packs weights into fewer bits for inference on CPUs, and Gist decides which weights are worth sending in the first place.
