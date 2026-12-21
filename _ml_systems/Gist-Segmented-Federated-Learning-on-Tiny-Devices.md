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

After a long trip, nobody reads their whole diary aloud to a friend. We tell the parts that matter and skip the rest. Small devices that learn together face the same choice. In our [work on gossip learning](/ml_systems/Gossip-Learning-on-Microcontrollers), a microcontroller pushed one model segment to a couple of peers after a training round, and it picked that segment at random. A random pick treats a weight that barely affects the output the same as one the model depends on.

[Our paper](/publication/gist) at the FLEdge-AI workshop of ACM MobiCom 2025 makes this choice on purpose. Gist lets devices send the gist of their updates in decentralized federated learning (DFL), where peers train one model together without a server. The paper received the workshop's Best Paper Award.

## Sort, pick, and weigh

Gist rests on three mechanisms. Our aim was to spend scarce memory and radio time on the updates that move the model most, while still keeping the models of different devices diverse.

- After local training, a device sorts its parameters by magnitude and cuts them into segments at percentile thresholds. Magnitude serves as a cheap stand-in for importance. Parameters below the lowest threshold are not sent at all, and this speeds up and steadies training when data differs from device to device.
- The device then picks which segment to send, with a softmax over the mean value of each segment as the probability. Important segments travel more often, yet the others still circulate.
- Every message carries the sender's accuracy on a shared test set. The receiver weights incoming values by this accuracy, so better peers count more. We call this success-based aggregation.

A message holds a small header with the accuracy and a bitmap that marks which positions the values belong to. The receiver puts the values in place, counts how many contributions a position got, and averages them with its own model. On the boards, we wrote this in C on top of the AIfES framework. Received segments are summed into one buffer as they arrive, so memory use stays flat.

## Tests on three models and up to 200 devices

We developed Gist with the [simulation and emulation twins](/ml_systems/Digital-Twins-for-Decentralized-AI-on-Microcontrollers) from our MobiCom poster and then tested it on a cluster of ten ESP32-S3 boards. We trained a fully connected network and LeNet5 on MNIST, and MobileNet on CIFAR-10. A device held 600 images and used 150 of them for training in a run. The baselines were centralized averaging, decentralized federated averaging (DFA), a segmented version of DFA with random segments, segmented pulling, and AdaStair.

Across the three setups, Gist reaches 4 to 5% higher accuracy than the best baseline, both during training and after convergence. Combined with AdaStair, our schedule that lowers the learning rate over rounds, the gap grows to up to 20%. On the ten real boards, Gist again gives the best accuracy on average and at the end of training.

Scale makes the difference clearer. With 200 emulated devices, Gist pulls away from the other methods. Success-based aggregation beat plain averaging in our tests, and its advantage became visible after the first 25 rounds or so.

The number of segments matters as well. With two segments, a device sends half its model each time, and the baselines prefer that. Gist does better with six segments, that is, with smaller and more selective slices. The importance ranking makes small slices worth sending.

Making models cheaper for small hardware is a theme we keep returning to. [FullPack](/ml_systems/FullPack-Sub-Byte-Quantized-Inference-on-CPUs) packs weights into fewer bits for inference on CPUs. Gist instead decides which weights are worth sending in the first place.
