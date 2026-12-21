---
title: "Data-Driven Network Digital Twins for Kubernetes: Our Story So Far"
description: "How learned models of applications, load balancers, and autoscalers fit into one network digital twin for Kubernetes (WueWoWas '24 Best Paper)."
date: 2024-11-19
categories:
  - Paper
tags: [Network Digital Twin, Kubernetes, Machine Learning, 6G, Microservices]
paper_slug: data-driven-network-digital-twins
photo:
  link: /statics/photos/posts/data-driven-network-digital-twins.svg
  alt: "A cartoon Kubernetes ship and its dashed twin inside a mirror, with small robots carrying data blocks to the mirror and an award ribbon on its frame"
visible: true
---

Three of our earlier posts describe pieces of one puzzle. [KAPETÁNIOS](/ml_systems/Kapetanios-Kubernetes-Digital-Twin) tuned the Kubernetes autoscaler with help from a digital twin. [Our load balancer study](/ml_systems/Can-We-Machine-Learn-Network-Function-Behavior) tested how much of a network function a model can learn from traffic data. [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling) let an autoscaler renew its own forecast after demand changed. At the KuVS Würzburg Workshop on 6G Networks (WueWoWas '24), we placed these pieces next to each other in [a short paper](/publication/data-driven-network-digital-twins) led by Răzvan-Mihai Ursu. The paper received the Best Paper Award of the workshop.

## Why operators want a twin

Microservices now run far beyond web shops. The 5G core network and the RAN Intelligent Controller of Open RAN are also built from containerized services, and Kubernetes often manages them. Kubernetes exposes many settings, such as autoscaler thresholds, load balancing policies, and resource limits per pod. Good values depend on the application and on its traffic, and a wrong choice costs either money or latency.

A network digital twin (NDT) is a model that mirrors the current state of a cluster and predicts how it will behave next. With a twin, an operator can test what-if scenarios, plan capacity, optimize settings, or look for the cause of a problem, all without touching the live system.

## When simulators slow down

Most twins today rest on detailed simulators. These follow each request through hand-written models of the cluster components. As clusters and traffic grow, the simulators slow down. A twin that needs more than an hour to predict the next hour is of no help for decisions that have to be made within minutes.

Data-driven models offer a way out. They learn the relation between inputs and outputs of a component from measurements and skip the internal details. In return for some detail, they can run faster than real time and still predict with reasonable accuracy.

## One architecture, three results

In the paper, we outline an architecture for using NDTs to optimize a Kubernetes cluster. The twin collects measurements from the cluster, learns behavior models from them, evaluates candidate configurations with these models, and applies the best one. Our earlier results fit into this architecture at different places.

- Application behavior. In KAPETÁNIOS, a learned profile of the CPU cost of requests drove simulations that cut the requested pod seconds by 37% while request latency stayed almost the same.
- Load balancer behavior. Predicting the final pod choice of the NGINX ingress controller failed because of a random step in its logic. Learning its internal EWMA scores worked, and the model ranked pods correctly for 44.3% of requests, against about 14% for a random ranking.
- Autoscaler operation. HYPA showed that learning can improve a Kubernetes component directly. It switches between forecast and reaction, and it retrains the forecast when demand shifts for longer periods.

The first two results model parts of the cluster for the twin. The third goes one step further and uses the learned models inside the control loop of the cluster itself. Together they support the main claim of the paper, namely that data-driven approaches can give twins the speed they need with an accuracy that is good enough for configuration decisions.

## The open design question

Seen side by side, these results raise a question that our earlier work left open. Once we can learn single components, should a twin model the cluster component by component, or should it learn the whole system at once?

A twin built from components is easy to reason about. When one part of the cluster changes, we replace one model. A single model of the whole system may be faster, and it avoids errors that travel from one learned component into the next. The right level of abstraction decides accuracy, speed, and the effort to keep a twin up to date. We see this trade-off as the central open question for data-driven twins of Kubernetes clusters.
