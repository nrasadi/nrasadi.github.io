---
title: "Centralized or Decentralized Digital Twins for Kubernetes Clusters"
description: "We compare a Kubernetes simulator with two learned digital twins. The centralized twin is the most accurate and runs 130 times faster than real time."
date: 2025-06-17
categories:
  - Paper
tags: [Network Digital Twin, Kubernetes, Time Series Forecasting, Simulation, Transformers]
paper_slug: centralized-vs-decentralized-digital-twins
photo:
  link: /statics/photos/posts/centralized-vs-decentralized-digital-twins.svg
  alt: "Three cartoon twins race to predict a Kubernetes cluster: a slow white box with gears, a gray box of small robots, and a fast black box robot"
visible: true
---

[My earlier post](/ml_systems/Data-Driven-Network-Digital-Twins-for-Kubernetes) on data-driven twins ended with an open design question. Should a twin learn a Kubernetes cluster piece by piece, or as one system? Speed is a big part of the answer. If a digital twin needs more than an hour of computing to predict the next hour of a cluster, an operator cannot use it to test a new autoscaler setting before the traffic changes.

[Comparative Analysis Between Decentralized and Centralized Network Digital Twins of Kubernetes Clusters](/publication/centralized-vs-decentralized-digital-twins), IEEE NetSoft 2025
{: .download}

Răzvan-Mihai Ursu led this comparison, and our question is: _on the same cluster and the same traffic, how do a handcrafted simulator, a twin of learned components, and a single learned model of the whole cluster compare in accuracy and speed?_
{: .info}

## Three twins of one cluster

The three twins differ in how much they know about the inside of the cluster.

The **handcrafted simulator** is a discrete event simulator written in Python. It follows each request through models of the load balancer, the pods, the metrics server, and the Horizontal Pod Autoscaler (HPA). Before using it as our baseline, we compared it with KubeTwin, a recent open-source Kubernetes simulator, and on our measurements ours had lower errors for both the request completion time and the pod count.

The **decentralized twin** keeps the structure of the simulator and swaps components for learned ones. A small neural network predicts the per-pod scores of the load balancer (the gray-box idea from [our NetSoft 2023 work](/ml_systems/Can-We-Machine-Learn-Network-Function-Behavior)). A convolutional network maps the request pattern to the number of pods and takes the place of the HPA. Delays between components come from distributions fitted to measurements.

The **centralized twin** ignores the components altogether. It builds on Lag-Llama, a transformer model for time series forecasting, which we extended to handle several input and output series. Given the recent history of requests per second and completion times, it predicts the next second, then feeds this prediction back as input and repeats.

Our cluster has one control plane node and four worker nodes. An NGINX ingress controller balances requests with the Peak EWMA policy, and the application keeps one CPU core busy for 100 ms per request. The HPA scales between 2 and 15 pods with a CPU target of 60%. For traffic, we replayed a public trace of a Function-as-a-Service platform for 72 hours, roughly 14 million requests, and kept the last 10.8 hours as test data.

## Results

Both learned twins predict the mean request completion time better than the simulator, by 18% to 53% depending on the twin and the prediction length. The centralized twin has the lowest mean absolute error (0.023 s), against 0.035 s for the decentralized twin and 0.043 s for the simulator. Its error grows a little when it predicts the full test period in one go.

The cluster itself varies between runs, even with identical traffic. To see how close the twins come to this limit, we replayed a 45-minute segment 20 times on the real cluster. The error of the centralized twin stays within 12% to 27% of this natural spread, and the other two are much further away.

Speed separates the approaches even more. The centralized twin predicts the 10.8-hour test period in under five minutes, 130 times faster than real time. The fully learned decentralized twin still processes the 2.7 million test requests one by one and runs more than twice as slow as real time.

## A few notes

- Inside the decentralized twin, the learned HPA gives the largest gain. It cuts the pod count error by 80% and makes the estimate of consumed pod hours 96% more accurate.
- Mixing learned and handcrafted parts can hurt. The learned load balancer improves the results when paired with the learned HPA and makes them worse with the handcrafted one. It had learned from data in which the pod count was always correct, so it depends on a good HPA model.
- Our cluster runs one service. Real deployments chain many services, and a single model of everything must be retrained when one of them changes. I expect the balance to shift for chains of microservices, and this is what we look at next.
