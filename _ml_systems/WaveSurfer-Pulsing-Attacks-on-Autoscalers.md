---
title: "WaveSurfer: How Timed Traffic Pulses Inflate Autoscaling Costs"
description: "WaveSurfer shows that short traffic pulses aligned with benign peaks make a Kubernetes autoscaler waste up to 5.3x more resources per attack request."
date: 2025-10-07
categories:
  - Paper
tags: [Kubernetes, Autoscaling, Cloud Security, Pulsing Attacks]
paper_slug: wavesurfer
photo:
  link: /statics/photos/posts/wavesurfer.svg
  alt: "A masked cartoon surfer on a red board rides a blue traffic wave and sends small red pulses towards an island full of sleepy containers and a stopwatch"
visible: true
---

Autoscaling is often seen as a defense against denial of service. When traffic floods a service, the autoscaler adds replicas and the service keeps answering. That capacity is not free, though, and an attacker who cannot take a service down can still make its owner pay for replicas that nobody needs.

[WaveSurfer - Scheduling Irregular Pulsing Attacks on Microservice Autoscaling](/publication/wavesurfer), ACM SIGCOMM 2025 Poster
{: .download}

In [Simurgh](/ml_systems/Simurgh-Adversarial-Benchmarking-for-Microservices), parallel agents searched for harmful traffic automatically. With WaveSurfer we design one pattern by hand, target the Kubernetes Horizontal Pod Autoscaler (HPA), and measure how much it costs the operator.

Here we ask: _can pulses that are smaller and less regular than a flood make the autoscaler waste more resources per attack request?_
{: .info}

## Background

The HPA watches CPU utilization and changes the replica count to keep it near a target. To avoid flapping, it adds replicas fast and removes them slowly. After demand falls, it keeps the extra replicas for a stabilization window (five minutes by default) and picks the highest recommendation it saw during that window. For normal traffic this is the right call. It also means that a short burst buys a long period of extra capacity.

Earlier pulsing attacks like YoYo exploit this asymmetry with regular on and off periods. They usually assume that attack traffic is much larger than normal traffic, and such floods are easy to spot.

## How WaveSurfer works

WaveSurfer, our attack scheduler, combines two ideas. First, it places a few smaller pulses inside each main pulse, which we call a pulse-over-pulse pattern. These small fluctuations lead the autoscaler to recommend more replicas than the load needs. Second, it does not pulse on a fixed clock. It watches the benign traffic, smooths it at the time scale of the autoscaler's metric readings, and adds its own traffic on top of natural peaks. From the outside, the result looks like an extension of normal user activity.

To compare patterns fairly, we define an effectiveness metric. It divides the extra resource use caused by the attack (utilization times replicas) by the number of requests the attacker sends.

We ran the experiments on a cluster of four Kubernetes nodes with three applications, namely object detection with YOLO, a dynamic web application, and matrix multiplication. Benign traffic came from Huawei cloud traces and from the 1998 FIFA World Cup logs, both with timestamps at the scale of seconds.

## Results

A pattern that ignores benign traffic already beats YoYo. With the traffic-aware scheduler, WaveSurfer reaches up to 5.3 times the effectiveness of a constant flood and 3.6 times that of the classic on-off pulse. In other words, each attack request causes several times more wasted capacity.

## Some points worth noting

- The stabilization rules of the HPA are tuned for ordinary demand, and their behavior is visible from outside. An attacker only needs to know roughly how long new pods take to serve and how long the scale-down window is.
- Our own earlier designs, including [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling), aimed at cost and latency under normal shifts in demand. I think shaped traffic deserves a place in that design process as well.
- One practical check for operators is to compare provisioned capacity with useful work over long windows, since the waste builds up slowly and is hard to see in a single burst.
