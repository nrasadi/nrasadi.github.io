---
title: "tinyGist: Adaptive Segmented Federated Learning on Microcontrollers"
description: "tinyGist trains models on up to 20 real microcontrollers with no server, converging 1.35-3.3x faster with about 3x less traffic than full-model sharing."
date: 2026-12-15
categories:
  - Paper
tags: [Federated Learning, Microcontrollers, TinyML, Gossip Learning, Reproducibility]
paper_slug: tinygist
photo:
  link: /statics/photos/posts/tinygist.svg
  alt: "Seven microcontroller boards of different sizes in a dotted network pass small cards with two colored squares to each other. One board has speed lines behind it, and a stopwatch shows a short time."
visible: true
---

[Gist](/ml_systems/Gist-Segmented-Federated-Learning-on-Tiny-Devices) showed that microcontrollers in decentralized federated learning (DFL) do better when they exchange the most important segments of their models instead of the full model. That workshop paper, however, covered three models and one board type, and it left a few questions open. Does the idea hold on more models and tasks? What happens when the cluster mixes fast and slow boards? And why does such a simple importance measure (parameter magnitude) work so well?

[Adaptive Segmented Decentralized Federated Learning on Tiny Devices](/publication/tinygist), ACM MobiCom 2026
{: .download}

The mix of hardware is not a corner case. Real sensor networks consist of chips bought at different times for different jobs, and a 240 MHz board finishes its round and sends its update while an 80 MHz one is still halfway through. Add weak Wi-Fi, small memory, and many different tasks, and you get the setting we target with tinyGist.

Our question in this paper is: _Can importance-based segmented DFL train well on real, mixed clusters of microcontrollers across many models and tasks, at a cost that a microcontroller can afford?_
{: .info}

## What changes compared with Gist

The core loop stays the same. A device splits its parameters into segments by magnitude, sends segments to random peers with a probability tied to their importance, and weights what it receives by the sender's accuracy. On top of that, tinyGist adds three things.

First, adaptive learning rates are now part of the design. We brought in AdaStair and AdaLoss from our [gossip learning work](/ml_systems/Gossip-Learning-on-Microcontrollers), where they keep training stable.

Second, we checked whether magnitude is a fair stand-in for importance. We compared it with six reference measures based on gradients, the Fisher information, and the Hessian. Magnitude needs no extra backward pass and no extra buffers, it follows the reference rankings well, and it costs at least 50,000 times less to compute. In my view, this is what makes the method practical on a microcontroller in the first place.

Third, we characterized how tinyGist interacts with two common privacy tools, differential privacy and secure aggregation.

## Setup and results

We kept the three-stage pipeline from our [digital twins poster](/ml_systems/Digital-Twins-for-Decentralized-AI-on-Microcontrollers). A PyTorch simulation explores ideas, topologies, and datasets. An emulation runs hundreds of QEMU-based ESP32 devices in Docker containers with the real compiled firmware. The hardware stage uses 20 boards on 2.4 GHz Wi-Fi with three clock speeds (ESP32-S3 at 240 MHz, M5Stack Core2 at 160 MHz, and ESP32-WROVER at 80 MHz), all of them training on-device with the AIfES framework.

In total, tinyGist covers eight models and fifteen tasks in object classification, object detection, motion recognition, and keyword spotting, with networks of 5 to 200 devices. Against existing baselines, it converges 1.35 to 3.3 times faster and reaches up to 17% higher accuracy, while sending roughly a third of the data that methods with full-model exchange need.

Figure 5 of the paper (also shown on the paper page) reports wall-clock time on a cluster of ten identical real boards. To reach a given accuracy, decentralized federated averaging takes about 3.3 times longer than tinyGist, and the best segmented baseline needs about a third more time. The gap is widest at the highest target of 90%.

## Artifact

We packed the simulation, the ESP32 emulation, and the workflows for physical boards into one container image. The artifact received all three ACM badges (Available, Evaluated, and Results Reproduced). The [code is on GitHub](https://github.com/TinyGist/tinyGist), and the [project page](https://tinygist.github.io) has a short video and a small interactive lab where you can split a toy model and send gists by hand.

Looking back, our first gossip experiments on ten boards picked segments at random. In tinyGist, that pick has become a ranking that is cheap enough for a microcontroller and agrees well with much heavier measures of importance.
