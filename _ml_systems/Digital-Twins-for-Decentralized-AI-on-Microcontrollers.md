---
title: "Zwe3: Digital Twins for Decentralized AI on Microcontrollers"
description: "A simulation twin and a container-based emulation twin let us test decentralized federated learning on up to 200 virtual ESP32-S3 boards before hardware."
date: 2025-11-18
categories:
  - Paper
tags: [Digital Twins, Federated Learning, Microcontrollers, Emulation, TinyML]
paper_slug: road-to-tiny-reality
photo:
  link: /statics/photos/posts/road-to-tiny-reality.svg
  alt: "A road with three stops. A laptop shows a dashed sketch of a board, a stack of shipping containers holds small board faces, and a real board waits next to a finish flag."
visible: true
---

Research on decentralized federated learning (DFL) for microcontrollers is usually done in one of two ways. Either the algorithm is evaluated in a Python simulation, which is fast but ignores memory limits, radio delays, and the timing of real firmware, or it runs on a handful of real boards, which is realistic but slow. When we [ran gossip learning on ESP32 boards](/ml_systems/Gossip-Learning-on-Microcontrollers), we went through the hardware loop many times. Flash the firmware onto ten boards, wait until they all join the Wi-Fi network, start a run, and hope that no board resets halfway through. Every new idea paid this price.

[Road to Tiny Reality: Digital Twins for Decentralized AI on Microcontrollers](/publication/road-to-tiny-reality), ACM MobiCom 2025 (poster)
{: .download}

This poster asks: _How can we test DFL methods at the speed of simulation, at a scale of hundreds of devices, and still get results that hold on real hardware?_
{: .info}

Our answer is Zwe3, short for the German "Zwei Zwergzwillinge", or "two tiny twins" (a mouthful even for German speakers, I admit). A digital twin is a software copy of a system that behaves like the original. We had built twins before for Kubernetes, where a [data-driven twin](/ml_systems/Data-Driven-Network-Digital-Twins-for-Kubernetes) predicts how a cluster reacts to a change. For DFL on microcontrollers, we split the job into two twins plus the real cluster.

## The pipeline

The first twin is a simulation in Python with PyTorch and NumPy, and it drops the hardware limits on purpose. We use it to try new training, segmentation, and aggregation methods, to tune learning rates and batch sizes, and to repeat runs with many seeds. It scales to hundreds or thousands of virtual devices, so we see how a method behaves in a large network before writing any C code.

The second twin emulates the boards themselves. Virtual microcontrollers run the C firmware of the real ESP32-S3 boards, with the same memory limits and a full TCP/IP stack, and each instance lives in its own container on one host. Linux traffic control sets the delay, packet loss, and bandwidth of every instance separately, which lets us recreate a noisy network whenever we need it. On-device training and inference use the AIfES framework.

Finally, a physical testbed of up to ten ESP32-S3 boards runs the identical firmware and tells us whether the emulation matches real behavior.

## How close do the twins get?

We ran four DFL methods on both twins and on ten real boards for 150 communication rounds, namely decentralized federated averaging (DecFedAvg), AdaStair, an importance-based segmentation method (Imp), and Imp combined with AdaStair. For all four, both twins follow the trend of the real devices. The simulation twin sometimes undershoots the accuracy of the hardware, while the emulation twin tracks the measurements closely.

The emulation also takes us beyond what fits on a desk. We ran the importance-based method on 10, 100, and 200 emulated microcontrollers, and as expected, larger networks show smaller swings in accuracy from round to round. With 200 devices, we then compared all four methods side by side. Doing the same with 200 real boards is not something a lab does casually.

Some points worth noting:

- The faster loop changed how we work. An idea goes into the simulation and is tested within hours, then checked in emulation, and only at the end confirmed on hardware.
- This is how the importance-based method came about. It sends sparse parts of the model chosen by importance and does better than earlier methods, both on the twins and on the real boards. We presented it at the FLEdge-AI workshop during the same conference.
- The two stages mirror a choice we studied for Kubernetes, where we compared [centralized and decentralized twins](/ml_systems/Centralized-or-Decentralized-Digital-Twins-for-Kubernetes). In my view, the right twin depends on the question. The simulation answers questions about an algorithm quickly, and the emulation tells us whether those answers survive real firmware on a real network.
