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

Autoscalers in Kubernetes are reactive. They wake up periodically, read metrics that already lag, and add or remove replicas, and each controller does this in its own way. The default Horizontal Pod Autoscaler (HPA) adds replicas early and holds them for a while, other controllers climb slowly or overshoot and correct, and these differences show up in the replica count as well as in the latency that clients see. Our earlier work, [WaveSurfer](/ml_systems/WaveSurfer-Pulsing-Attacks-on-Autoscalers), showed why this matters. Pulses matched to a controller's timing cost the service owner up to 5.3 times more than a flat flood with the same budget. WaveSurfer, however, learned that timing by active probing, which spends traffic and can be noticed.

[Which Autoscaler Is Running? Classifying Controllers from Outside and Inside](/publication/autoscaler-fingerprinting), IEEE NFV-SDN 2026 (Best Paper Award)
{: .download}

In this paper we take one step back and ask: _how much of the controller does the observed behavior of a service give away, without any probing?_
{: .info}

The question has two sides. An attacker profits from the answer, but so does a service provider who wants to check that a vendor really runs the controller it declares in a contract.

## Setup

We group autoscalers into four families based on how they decide. Reactive controllers compare utilization with a target, as the HPA does. Windowed statistical controllers aggregate usage over a window, as in Autopilot. Predictive controllers forecast demand, and event-driven controllers such as KEDA scale on requests per second or latency.

Our testbed has seven controllers from these families, namely HPA, a faster HPA variant, an Autopilot-style controller, a linear forecast HPA, NPA, and two KEDA setups. NPA is an in-house hybrid that adds a calibrated forecast to the HPA feedback, a mix we first tried in [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling). They run behind seven applications (a web app, three inference services, thumbnails, compression and PageRank) and four production-derived and synthetic traces, with and without added pulses. This gives us about 300 runs on a ten-node cluster.

We then compare two observers. The outside observer sees what a client sees, that is, response time, throughput and errors. The inside observer reads the replica count and the CPU signals. Features describe how each signal reacts to a jump in demand, over windows of 320 seconds, which is one full demand cycle. We test eleven classifiers, and the test application is always left out of training. This last point is important, since otherwise the classifier learns the application and not the controller.

## Results

From inside signals, the best classifier names the family in 90% of runs and the exact controller in 88%, on an application it has never seen. From outside signals, accuracy drops to 70% for the family and 51% for the controller, against majority baselines of 43% and 26%. Most outside errors happen among the three reactive and windowed controllers, which also look alike from the inside. Errors themselves turn out to be a useful outside clue, as they mark periods with missing capacity.

The outside observer does better when it knows the application. It then names the controller 55% of the time and places the CPU target within ten points 80% of the time. Pooling four runs instead of one raises outside family accuracy from 60% to 78%.

For operators, we simulated an audit in which half of the declared families are wrong. From external measurements alone, the classifier flags 90% of the false declarations, and 75% of its flags are correct.

The fingerprint is strongest at the family level. This is pretty much the level an attacker needs to pick a pulse pattern, and also the level a service contract usually states. Providers can therefore audit controllers without access to the vendor's cluster, and designers of autoscalers, including learned ones like those in our [RL study](/ml_systems/Why-RL-Autoscalers-Are-Hard-to-Get-Right), should expect their controller's behavior to be visible from the outside.
