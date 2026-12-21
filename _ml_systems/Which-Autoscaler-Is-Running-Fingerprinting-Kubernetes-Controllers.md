---
title: "Which Autoscaler Is Running? Identifying Kubernetes Controllers"
description: "From replica counts, a classifier names the Kubernetes autoscaler behind an unseen app 88% of the time, and client-side signals still reveal its family."
date: 2026-11-10
categories:
  - Paper
tags: [Kubernetes, Autoscaling, Fingerprinting, Machine Learning, Cloud Security]
paper_slug: autoscaler-fingerprinting
photo:
  link: /statics/photos/posts/autoscaler-fingerprinting.svg
  alt: "A cartoon detective with a magnifying glass studies a staircase line on the ground next to a line-up of four different robots, one of them under a spotlight"
visible: true
---

Every autoscaler has a walk. One adds replicas early and keeps them. Another climbs slowly. A third overshoots and corrects twice. If you put several of them behind the same bursty traffic, their replica curves look as different as handwriting, and so do the latency curves that users see.

[Our paper at IEEE NFV-SDN 2026](/publication/autoscaler-fingerprinting) received the Best Paper Award. It asks how much of this handwriting is readable from the outside. The question has two sides. A service provider may want to check that a vendor really runs the controller it declares in a contract. An attacker, on the other hand, profits from this knowledge too. Our [WaveSurfer study](/ml_systems/WaveSurfer-Pulsing-Attacks-on-Autoscalers) showed that pulses matched to a controller's timing cost the owner up to 5.3 times more than a flat flood, and it learned that timing by active probing. We wanted to know whether passive observation is enough.

## Seven controllers and two observers

We group autoscalers into four families by how they decide. Reactive controllers compare utilization with a target, as the Kubernetes HPA does. Windowed statistical controllers aggregate usage over a window, as in Autopilot. Predictive controllers forecast demand. Event-driven controllers such as KEDA scale on requests per second or latency.

Our testbed has seven controllers from these families, namely HPA, a faster HPA variant, an Autopilot-style controller, a linear forecast HPA, NPA (an in-house hybrid that adds a calibrated forecast to HPA feedback, a mix we first explored in [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling)), and two KEDA setups. They run behind seven applications, from a web app and three inference services to thumbnails, compression, and PageRank. Traffic follows four production-derived and synthetic traces, with and without added pulses. In total, we use about 300 runs on a ten-node cluster.

We compare two observers. The outside observer sees what a client sees, namely response time, throughput, and errors. The inside observer reads the replica count and CPU signals. Features describe how each signal reacts to a jump in demand, over windows of 320 seconds, one full demand cycle. We test eleven classifiers, and every test application stays out of training.

## How much the traffic reveals

From inside signals, the best classifier names the family in 90% of runs and the exact controller in 88%, on an application it has never seen. From outside signals, accuracy drops to 70% for the family and 51% for the controller. The majority baselines are 43% and 26%. Most outside errors happen among the three reactive and windowed controllers. These three also behave alike on inside signals. Errors turn out to be a useful outside clue, since they mark periods of missing capacity.

Knowing the application helps the outside observer further. It then names the controller 55% of the time and places the CPU target within ten points 80% of the time. Pooling four runs instead of one raises outside family accuracy from 60% to 78%.

For operators, we simulated an audit in which half of the declared families are wrong. From external measurements alone, the classifier flags 90% of the false declarations, and 75% of its flags are correct.

## A double-edged result

The fingerprint is real, and it is strongest at the family level. This is the level an attacker needs to choose a pattern, and it is also the level a service contract usually states. We see two practical lessons. Providers can audit controllers without access to the vendor's cluster. Designers of autoscalers, like those in our [RL study](/ml_systems/Why-RL-Autoscalers-Are-Hard-to-Get-Right), should assume that their controller's behavior is visible and plan defenses with that in mind.
