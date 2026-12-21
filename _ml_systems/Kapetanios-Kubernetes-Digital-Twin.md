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

An online shop updates its checkout service on a Friday afternoon. The new version needs a little more CPU time per request. Nothing breaks. Still, the Horizontal Pod Autoscaler (HPA), the Kubernetes component that starts and stops copies of a service, keeps the thresholds that someone tuned for the old version. From now on the cluster either runs more pods than it needs or reacts late to traffic peaks, and somebody has to notice this and retune the settings by hand on a live system.

KAPETÁNIOS starts from this situation. It is a demo that we presented at the 13th International Conference on Network of the Future (NoF 2022), led by Johannes Zerwas, and [our paper](/publication/kapetanios) describes it in detail. The name is the Greek word for captain. Kubernetes comes from the Greek word for helmsman, so we wanted a system that takes over the captain's job of steering the cluster.

## Fixed settings in a changing cluster

The HPA watches a metric such as the CPU utilization of the pods. It has two main knobs, namely how often it checks whether to scale and the utilization level at which it scales. Good values depend on how requests arrive over time and on how much CPU a request needs. Both change when users change their habits or when a new application version goes live. Operators can measure these profiles, but turning the measurements into HPA settings is slow and tedious work.

Our aim was to let the cluster do this work itself. The cluster should measure its workload, find better autoscaler settings, and apply them, with no trial and error on the production system.

## Five building blocks

KAPETÁNIOS has five parts that work in a loop.

- The production cluster serves real users and has one HPA per service.
- A canary cluster runs copies of the applications next to two sidecar containers. One sidecar is a reverse proxy that records the arrival, departure, and service time of requests. The other samples CPU utilization more than once per second.
- The digital twin (DT) collects data from both clusters and learns models from it, for example how request arrivals turn into CPU load.
- A simulation uses the learned models to estimate resource use and quality of service for a candidate configuration.
- The HPAEvolver searches for the HPA configuration that uses the fewest resources while it meets the quality targets. The DT then applies this configuration to the production cluster.

The canary cluster receives traffic from two sources. Some requests are mirrored from production, so the system notices when real traffic changes. A load generator adds synthetic patterns that rarely occur in daily traffic, because a machine learning model needs varied examples to predict well. Since candidate settings run in simulation and not on real machines, many of them can be tested at the same time.

## The demo, step by step

The demo runs a simple web application in which a request occupies one CPU core for a set time. A slider switches between four versions of the application with different processing times, much like a software update. Three steps follow. First, the canary cluster measures the new version, and a random forest regressor learns its profile. The screen shows how the old profile misses the measured utilization and how the new profile matches it. Second, the HPAEvolver runs simulations with the new profile and picks better HPA parameters. Third, the updated application goes to production with these parameters.

The average request completion time stays at about 0.07 s in this scenario. The pod seconds that the application requests drop by roughly 37%, from about 476 s to about 298 s. Pod seconds are the number of running pods summed over time, and cloud providers often bill by a similar measure.

## A loop worth keeping

The demo covers one application and one autoscaler. Its value for us lies in the loop itself. The cluster measures in a safe place, learns a model, tests settings in simulation, and applies the best one. Two parts of this loop deserve a closer look. The simulation needs models of more components than the application, such as the load balancer that spreads requests over pods. The learned profiles also age when traffic drifts for weeks and not for minutes. Both points are on our list for the coming months.
