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

Put a 240 MHz board next to an 80 MHz one and ask both to train the same model. The fast board finishes its round, sends an update, and starts the next round while the slow one is still halfway through. Real sensor networks look like this, a mix of chips bought at different times for different jobs. A method for learning on tiny devices has to cope with that mix, and with weak Wi-Fi, small memory, and many different tasks.

[Our paper](/publication/tinygist) at ACM MobiCom 2026 presents tinyGist for this setting. It grows out of [Gist](/ml_systems/Gist-Segmented-Federated-Learning-on-Tiny-Devices), where microcontrollers in decentralized federated learning (DFL) exchange the most important segments of their models instead of the full model. Gist worked on three models and one board type. With tinyGist we wanted to know if the idea holds on eight models, fifteen tasks, and mixed clusters, and why a simple importance measure works so well.

## What tinyGist adds

The core loop stays the same. A device splits its parameters into segments by magnitude, sends segments to random peers with a probability tied to their importance, and weights what it receives by the sender's accuracy. Three additions make the method more complete.

First, adaptive learning rates are now part of the design. We brought in AdaStair and AdaLoss from our [gossip learning work](/ml_systems/Gossip-Learning-on-Microcontrollers), where they keep training stable.

Second, we tested whether parameter magnitude is a fair stand-in for importance. We compared it with six reference measures based on gradients, the Fisher information, and the Hessian. Magnitude needs no extra backward pass and no extra buffers. It follows the reference rankings well and costs at least 50,000 times less to compute.

Third, we characterized how tinyGist interacts with two common privacy tools, differential privacy and secure aggregation.

## Twenty boards and two hundred virtual ones

We kept the three-stage pipeline from our [digital twins poster](/ml_systems/Digital-Twins-for-Decentralized-AI-on-Microcontrollers). A PyTorch simulation explores ideas, topologies, and datasets. An emulation runs hundreds of QEMU-based ESP32 devices in Docker containers with the real compiled firmware. The hardware stage uses 20 boards on 2.4 GHz Wi-Fi with three clock speeds, ESP32-S3 at 240 MHz, M5Stack Core2 at 160 MHz, and ESP32-WROVER at 80 MHz. They all train on-device with the AIfES framework.

The tasks cover object classification, object detection, motion recognition, and keyword spotting, with network sizes from 5 to 200 devices. Against existing baselines, tinyGist converges 1.35 to 3.3 times faster and reaches up to 17% higher accuracy. It also sends roughly a third of the data that methods exchanging full models need.

Figure 5 of the paper, also shown on the paper page, reports wall-clock time on a cluster of ten identical real boards. To reach a given accuracy, decentralized federated averaging takes about 3.3 times longer than tinyGist. The best segmented baseline needs about a third more time. The gap is widest at the highest target of 90%.

## Run it yourself

We packed the simulation, the ESP32 emulation, and the workflows for physical boards into one container image. The artifact received all three ACM badges, namely Available, Evaluated, and Results Reproduced. The [code is on GitHub](https://github.com/TinyGist/tinyGist), and the [project page](https://tinygist.github.io) has a short video and a small interactive lab where you can split a toy model and send gists by hand.

Our first gossip experiments on ten boards picked segments at random. In tinyGist, that pick has become a ranking that is cheap enough for a microcontroller and agrees well with far heavier measures of importance.
