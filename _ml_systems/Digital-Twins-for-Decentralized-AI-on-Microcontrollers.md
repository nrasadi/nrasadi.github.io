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

Testing a new learning algorithm on a cluster of microcontrollers is slow work. We flash the firmware onto ten boards, wait until they join the Wi-Fi network, start a run, and hope that no board resets halfway through. When we [ran gossip learning on ESP32 boards](/ml_systems/Gossip-Learning-on-Microcontrollers), we went through this loop many times. A pure simulation is much faster. It hides the things that make tiny devices hard, though, such as memory limits, radio delays, and the timing of real firmware.

Our aim was a pipeline that runs at the speed of simulation and still behaves like hardware. We present it in [our poster paper](/publication/road-to-tiny-reality) at ACM MobiCom 2025 in Hong Kong. The method is called Zwe3, short for the German "Zwei Zwergzwillinge", or "two tiny twins". The name is a mouthful even for Germans, and that is part of its charm.

## Two twins and a real cluster

A digital twin is a software copy of a system that behaves like the original. We had built twins before for Kubernetes clusters, where a [data-driven twin](/ml_systems/Data-Driven-Network-Digital-Twins-for-Kubernetes) predicts how a cluster will react to a change. For decentralized federated learning (DFL) on microcontrollers, we split the job into two stages.

The first twin is a simulation in Python with PyTorch and NumPy. It drops hardware limits on purpose. We use it to try new training, segmentation, and aggregation methods, to tune learning rates and batch sizes, and to repeat runs with many seeds. It also scales to hundreds or thousands of virtual devices, so we can see how a method behaves in a large network before writing any C code.

The second twin emulates the boards themselves. Virtual microcontrollers run the C firmware of the real ESP32-S3 boards, with identical memory limits and a full TCP/IP stack. Each instance lives in its own container on one host. Linux traffic control sets delay, packet loss, and bandwidth for each instance separately, so we can recreate a noisy network on demand. On-device training and inference use the AIfES framework.

A physical testbed of up to ten ESP32-S3 boards closes the loop. It runs identical firmware and checks that the emulation matches real behavior.

## How close the twins get

We ran four DFL methods on the two twins and on ten real boards for 150 communication rounds. The methods were decentralized federated averaging (DecFedAvg), AdaStair, an importance-based segmentation method (Imp), and Imp combined with AdaStair. For all four, both twins follow the trend of the real devices. The simulation twin sometimes undershoots the accuracy of the hardware. The emulation twin tracks the measurements closely.

The emulation twin also lets us go where our desk cannot. We ran the importance-based method on 10, 100, and 200 emulated microcontrollers. As we expected, larger networks show smaller swings in accuracy from round to round. With 200 devices, we then compared all four methods side by side. Running the same test on 200 real boards would be impractical for a lab.

## What the twins gave us

The faster loop changed how we work. We could try an idea in the simulation in hours, check it in emulation, and confirm it on hardware at the end. This is how the importance-based method came about. It sends sparse parts of the model chosen by importance and does better than earlier methods, both on the twins and on the real boards. We presented it at the FLEdge-AI workshop during the same conference.

The two stages also reflect a choice we studied for Kubernetes, where we compared [centralized and decentralized twins](/ml_systems/Centralized-or-Decentralized-Digital-Twins-for-Kubernetes). Here, too, the right twin depends on the question. The simulation gives quick answers about an algorithm, and the emulation tells us whether those answers hold with real firmware on a real network.
