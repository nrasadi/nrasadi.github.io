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

A weather forecast that arrives after the rain is of little use. A model of a computer cluster has the same problem. If a digital twin needs more than an hour of computing to predict the next hour of a cluster, an operator cannot use it to test a new autoscaler setting before the traffic changes.

[An earlier post](/ml_systems/Data-Driven-Network-Digital-Twins-for-Kubernetes) ended with an open design question. Should a data-driven twin learn a Kubernetes cluster piece by piece, or as one system? [The paper we presented at IEEE NetSoft 2025](/publication/centralized-vs-decentralized-digital-twins), led by Răzvan-Mihai Ursu, compares both options with a classic simulator on the same cluster and the same traffic.

## Three twins of one cluster

The three twins differ in how much they know about the inside of the cluster.

The handcrafted simulator is a discrete event simulator written in Python. It follows each request through models of the load balancer, the pods, the metrics server, and the Horizontal Pod Autoscaler (HPA). Before using it as our baseline, we compared it with KubeTwin, a recent open-source Kubernetes simulator. On our measurements, our simulator had lower errors for both the request completion time and the pod count.

The decentralized twin keeps the structure of the simulator and replaces components with learned ones. A small neural network predicts the per-pod scores of the load balancer, the gray-box idea from [our NetSoft 2023 work](/ml_systems/Can-We-Machine-Learn-Network-Function-Behavior). A convolutional network maps the request pattern to the number of pods and takes the place of the HPA. Delays between components come from distributions fitted to measurements.

The centralized twin ignores the components. It builds on Lag-Llama, a transformer model for time series forecasting, and we extended it to handle several input and output series. From the recent history of requests per second and completion times, it predicts the next second. It then feeds this prediction back as input and repeats.

## Testbed and traffic

Our cluster has one control plane node and four worker nodes. An NGINX ingress controller balances requests with the Peak EWMA policy, and the application keeps one CPU core busy for 100 ms per request. The HPA scales between 2 and 15 pods with a CPU target of 60%. For traffic, we replayed a public trace of a Function-as-a-Service platform for 72 hours, roughly 14 million requests. The last 10.8 hours served as test data for the three twins.

## Accuracy and speed

Both learned twins predicted the mean request completion time better than the simulator, by 18% to 53% depending on the twin and the prediction length. The centralized twin had the lowest mean absolute error, 0.023 s, while the decentralized twin reached 0.035 s and the simulator 0.043 s. Its error grew a little when it predicted the full test period in one go.

To see how close this is to the best possible result, we replayed a 45-minute segment 20 times on the real cluster. The cluster itself varies between runs, even with identical traffic. The error of the centralized twin stayed within 12% to 27% of this natural spread. The decentralized twin and the simulator were much further away.

Speed separates the approaches even more. The centralized twin predicts the 10.8-hour test period in under five minutes, 130 times faster than real time. The fully learned decentralized twin still processes each of the 2.7 million test requests one by one and runs more than twice as slow as real time.

Inside the decentralized twin, the learned HPA gave the largest gain. It cut the pod count error by 80% and made the estimate of consumed pod hours 96% more accurate. Mixing learned and handcrafted parts also caused trouble. The learned load balancer improved the results when paired with the learned HPA, and it made them worse with the handcrafted one. It had learned from data in which the pod count was always correct, so it depended on a good HPA model.

## Lessons for twin design

For a cluster that runs one service, learning the system as a whole gave the most accurate and the fastest twin. Learning components one at a time still has a place, since a learned HPA alone brought a large improvement, but a twin that mixes learned and handcrafted components can lose accuracy when the parts disagree. Real deployments chain many services, and a single model of everything must be retrained when one of them changes. How this balance shifts for chains of microservices is the next question on our list.
