---
title: "Gossip Learning on Microcontrollers with Adaptive Learning Rates"
description: "Ten ESP32 boards train one model over Wi-Fi with no server. Adaptive learning rates add up to 19% accuracy and cut traffic by up to 57% against GossipFL."
date: 2024-01-23
categories:
  - Paper
tags: [Federated Learning, Gossip Learning, Microcontrollers, TinyML]
paper_slug: decentralized-federated-gossip-learning
photo:
  link: /statics/photos/posts/decentralized-federated-gossip-learning.svg
  alt: "Four smiling microcontroller boards linked by a dotted Wi-Fi mesh. One board passes half of its model to a neighbor in a speech bubble, and a ball rolls down a staircase labeled learning rate."
visible: true
---

Federated learning (FL) lets many devices train one model together while their data stays on the device. Each device trains on its own samples and shares only the model weights, and in the classic setup a central server collects these weights and averages them. For a few phones this works well. For a swarm of small sensors, though, the server becomes a single point of failure and a traffic bottleneck, and quite often it belongs to a party that the device owners do not fully trust.

[Adaptive Decentralized Federated Gossip Learning for Resource-Constrained IoT Devices](/publication/decentralized-federated-gossip-learning), DistributedML workshop at ACM CoNEXT 2023
{: .download}

In decentralized federated learning (DFL), there is no server. Devices average their models with the models they receive from their peers. Gossip is a cheap way to spread models in such a network, since after a training round a device sends its model to a few randomly picked neighbors. Traffic stays low, but the random exchange slows down learning and often ends at a lower accuracy. On a board with a few hundred kilobytes of memory and a shared radio channel, both problems become worse.

This paper asks: _How can we keep the low traffic of gossip and still reach good accuracy when the whole training loop runs on real microcontrollers?_
{: .info}

Lars Wulfert from Fraunhofer IMS led this work. In an [earlier post](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices), we split inference across small IoT devices, and here the devices also learn.

## How it works

We looked at two knobs, the learning rate on each device and the protocol that moves the models around.

The learning rate decides how far one training step moves the model. Our first method, AdaStair, halves it at fixed points, namely after half, three quarters, and 85% of the planned rounds. The second one, AdaLoss, watches the loss on the device's own test data and halves the rate once the loss stops improving for a while. Both run locally and need no coordination between devices.

For the protocol, a device splits its model into segments, picks one at random, and pushes it to a handful of peers. GossipFL, the segmented gossip method we compare with, lets devices pull segments from their peers instead, and these extra requests cost traffic and cause collisions on the radio. Our devices merge incoming segments as soon as enough of them have arrived, without waiting for anyone. We also quantize the segments to 16 or 8 bits before sending them.

## Results

We started with a simulation of ten clients on MNIST handwritten digits. To fit the model on a microcontroller, we shrank each image from 784 to 49 input values and trained a small fully connected network with one hidden layer of 12 neurons. Each client held three digit classes, so the data across clients was far from uniform (non-IID). Then we moved to hardware, with ten ESP32 boards in a partial Wi-Fi ad-hoc mesh plus one extra board that collected the results. A second task used four boards and muscle activity data to recognize four hand gestures (rock, paper, scissors, and ok).

Compared with GossipFL, our methods improve accuracy by up to 19% and cut communication by up to 57%. On MNIST, GossipFL with full 32-bit weights sent around 86 MB during a run and reached close to 59% accuracy. AdaLoss with 8-bit segments sent about 24 MB and reached roughly 72%. Quantization even helped accuracy a little (up to 5%), because the weights in the last layer are large enough that 32-bit precision adds nothing.

## A few notes

- Halving the bits does not always halve the traffic. Packets on the mesh have a fixed maximum size, and for the small gesture model, going from 16 to 8 bits saved a single packet per segment.
- The models are tiny, which is what fits on these boards. I expect the gap between the methods to change for larger models and larger networks, and ten boards on a desk only tell part of that story.
- Our [glucometer reader](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud) split its work between a phone and the cloud. This project goes one step further and leaves no server in the loop at all.
- A device still picks the segment to send at random. Which parts of a model deserve the scarce radio time is the question we kept coming back to after this paper.
