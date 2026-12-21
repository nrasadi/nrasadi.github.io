---
title: "KAPETÁNIOS: A Digital Twin That Tunes the Kubernetes Autoscaler"
description: "A Kubernetes cluster that learns its workload in a digital twin and retunes its pod autoscaler, cutting requested pod seconds by about 37%."
date: 2022-11-22
categories:
  - Paper
tags: [Kubernetes, Digital Twin, Autoscaling, Machine Learning]
paper_slug: kapetanios
photo:
  link: /statics/photos/posts/kapetanios.svg
  alt: "A cartoon ship captain at a helm steers a Kubernetes cluster while a twin cluster in a bubble tests settings next to it"
visible: true
---

Kubernetes scales a service with the Horizontal Pod Autoscaler (HPA). The HPA watches a metric such as the CPU utilization of the pods and starts or stops replicas to keep that metric near a target. Two of its knobs matter most here, namely how often it checks whether to scale and the utilization level at which it scales. Good values depend on how requests arrive over time and on how much CPU time a request needs. Both change quite often in practice, for example when users change their habits or when a new version of the application goes live, while the thresholds that someone once tuned for the old version stay as they were. The cluster then either runs more pods than it needs or reacts late to peaks, and someone has to notice this and retune it by hand on a live system.

[KAPETÁNIOS: Automated Kubernetes Adaptation through a Digital Twin](/publication/kapetanios), NoF 2022
{: .download}

The question we ask is: _can a cluster measure its own workload, find better autoscaler settings, and apply them without any trial and error on the production system?_
{: .info}

KAPETÁNIOS is a demo that we presented at the 13th International Conference on Network of the Future (NoF 2022), led by Johannes Zerwas. The name is the Greek word for captain. Kubernetes comes from the Greek word for helmsman, so the name was a fairly natural pick for a system that steers the cluster.

## How it works

The system is a loop of five parts:

- The production cluster serves real users and has one HPA per service.
- A canary cluster runs copies of the applications, each next to two sidecar containers. One sidecar is a reverse proxy that records the arrival, departure, and service time of requests. The other samples CPU utilization more than once per second.
- The digital twin (DT) collects data from both clusters and learns models from it, for example how request arrivals turn into CPU load.
- A simulation uses the learned models to estimate resource use and quality of service for a candidate configuration.
- The HPAEvolver searches for the HPA configuration that uses the fewest resources while meeting the quality targets, and the DT applies it to production.

Traffic to the canary cluster comes from two sources. Part of it is mirrored from production, so we notice when real traffic changes. On top of that, a load generator adds synthetic patterns that rarely show up in daily traffic, since a machine learning model needs varied examples to predict well. Candidate settings run in simulation and not on real machines, which lets us test many of them at once.

## The demo

The demo application is a simple web service in which a request occupies one CPU core for a set time. A slider switches between four versions with different processing times, pretty much like a software update. After a switch, the canary cluster measures the new version and a random forest regressor learns its profile. On the screen, the old profile misses the measured utilization and the new one matches it. The HPAEvolver then simulates with the new profile and picks new HPA parameters, and the updated application goes to production with them.

In this scenario the average request completion time stays at about 0.07 s. The pod seconds that the application requests drop by roughly 37%, from about 476 s to about 298 s. Pod seconds are the number of running pods summed over time, and cloud providers often bill by a similar measure.

## A few notes

- It is a demo with one application and one autoscaler. The numbers show that the loop works in this setting, and I would not read them as a general saving.
- The simulation here only models the application. A real request path has more components, the load balancer being the first one that comes to mind, and the twin needs models for them as well.
- Learned profiles age. Traffic that drifts over weeks, and not over minutes, needs some way of telling the twin that its models are out of date.

The last two points are on our list for the coming months.
