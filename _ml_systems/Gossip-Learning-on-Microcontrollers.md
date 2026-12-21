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

A wristband that reads muscle signals, or a sensor on a factory floor, collects data that its owner would rather keep close. Federated learning (FL) lets such devices train one model together without moving that data. Each device trains on its own samples and sends only model weights. In the usual setup, a central server collects and averages the weights. For a swarm of small sensors, this server is a single point of failure and a traffic bottleneck, and it may belong to a party that the device owners do not trust.

[Our paper](/publication/decentralized-federated-gossip-learning) at the DistributedML workshop of ACM CoNEXT 2023 removes the server and runs the full training loop on microcontrollers. Lars Wulfert from Fraunhofer IMS led this work. In an [earlier post](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) we split inference across small IoT devices. Here the devices also learn.

## Learning without a server

In decentralized federated learning (DFL), devices average their models with models they receive from peers. Gossip is a cheap way to spread models in such a network. After a training round, a device sends its model to a few neighbors picked at random. Traffic stays low, yet the random exchange slows learning and often ends at a lower accuracy. On a board with a few hundred kilobytes of memory and a shared radio channel, both problems grow.

Our aim was to keep the low traffic of gossip and still reach good accuracy on real boards. We saw two levers, namely the learning rate on each device and the protocol that moves the models.

## Two schedules and a lighter protocol

The learning rate sets how far one training step moves the model. Our first method, AdaStair, halves it at fixed points, after half, three quarters, and 85% of the planned rounds. The second method, AdaLoss, watches the loss on the device's own test data and halves the rate when the loss stops improving for a while. Both run locally, without any coordination between devices.

For the protocol, a device splits its model into segments, picks one at random, and pushes it to a handful of peers. GossipFL, the segmented gossip method we compare with, lets devices pull segments from peers instead. Those extra requests cost traffic and cause collisions on the radio. Our devices merge incoming segments as soon as enough of them have arrived, without waiting for anyone. We also quantize segments to 16 or 8 bits before sending them.

## From simulation to ten boards

We first simulated ten clients on MNIST handwritten digits. To fit a microcontroller, we shrank each image from 784 to 49 input values and trained a small fully connected network with one hidden layer of 12 neurons. Every client held three digit classes, so the data across clients was far from uniform (non-IID). We then moved to hardware, with ten ESP32 boards in a partial Wi-Fi ad-hoc mesh and one extra board that collected results for evaluation. A second task used four boards and muscle activity data to recognize four hand gestures, namely rock, paper, scissors, and ok.

Compared with GossipFL, our methods improve accuracy by up to 19% and cut communication by up to 57%. On MNIST, GossipFL with full 32-bit weights sent around 86 MB during a run and reached close to 59% accuracy. AdaLoss with 8-bit segments sent about 24 MB and reached roughly 72%. Quantization also helped accuracy a little, by up to 5%, because the weights in the last layer are large enough that 32-bit precision adds nothing.

Halving the bits did not always halve the traffic. Packets on the mesh have a fixed maximum size, so for the small gesture model, going from 16 to 8 bits saved a single packet per segment.

Our [glucometer reader](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud) split its work between a phone and the cloud. This project goes one step further and leaves no server in the loop. In this paper, a device still picks the segment to send at random. Which parts of a model deserve the scarce radio time is the question we kept coming back to.
