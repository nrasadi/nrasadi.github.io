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

Autoscaling is often described as a shield against denial of service. If traffic floods a service, the autoscaler adds replicas and the service keeps answering. The shield has a price, though, and someone else decides when the bill grows. An attacker who cannot take a service down can still make its owner pay for capacity that nobody needs.

Our [ACM SIGCOMM 2025 poster](/publication/wavesurfer) studies this threat for the Kubernetes Horizontal Pod Autoscaler (HPA). It continues the search from [Simurgh](/ml_systems/Simurgh-Adversarial-Benchmarking-for-Microservices), where agents looked for harmful traffic automatically. Here we design one pattern by hand and measure its cost.

## A stable controller is also a predictable one

The HPA watches CPU utilization and changes the replica count to keep it near a target. To avoid flapping, it adds replicas fast and removes them slowly. After demand falls, it keeps the extra replicas for a stabilization window, and it picks the highest recommendation it saw during that window. This caution is good for normal traffic. It also means that a short burst buys a long period of extra capacity.

Earlier pulsing attacks like YoYo use this asymmetry with regular on and off periods. They usually assume that attack traffic is much larger than normal traffic, and these floods are easy to spot. We asked whether a smaller and less regular pattern can do more harm.

## Riding the waves of normal traffic

WaveSurfer, our attack scheduler, combines two ideas. First, it places a few smaller pulses inside each main pulse. We call this a pulse-over-pulse pattern. The small fluctuations lead the autoscaler to recommend more replicas than the load needs. Second, it does not send pulses on a fixed clock. It watches the benign traffic, smooths it at the time scale of the autoscaler's metric readings, and adds its traffic on top of natural peaks. The result looks like an extension of normal user activity, not like a separate flood.

To compare patterns fairly, we define an effectiveness metric. It divides the extra resource use caused by the attack, in utilization times replicas, by the number of requests the attacker sends.

We ran the experiments on a cluster of four Kubernetes nodes with three applications, namely object detection with YOLO, a dynamic web application, and matrix multiplication. Benign traffic came from Huawei cloud traces and from the 1998 FIFA World Cup logs, both with timestamps at the scale of seconds.

## Results and what they mean for defenders

A pattern that ignores benign traffic already beats YoYo. With the traffic-aware scheduler, WaveSurfer reaches up to 5.3 times the effectiveness of a constant flood and 3.6 times that of the classic on-off pulse. In other words, each attack request causes several times more wasted capacity.

The message for anyone who builds autoscalers is clear. Stabilization rules are tuned for ordinary demand, and their behavior is visible from outside. Our own earlier designs, including the hybrid autoscaler [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling), aimed at cost and latency under normal shifts in demand. WaveSurfer suggests that robustness against shaped traffic deserves a place in that design process, for example through checks that compare provisioned capacity with useful work over long windows.
