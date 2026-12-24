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

This is a short one. At the KuVS Würzburg Workshop on 6G Networks (WueWoWas '24), we presented a short paper led by Răzvan-Mihai Ursu that puts three of our earlier works next to each other, and it received the Best Paper Award of the workshop.

[Towards Data-Driven Approaches for Network Digital Twins of Microservice-Based Architectures](/publication/data-driven-network-digital-twins), WueWoWas 2024
{: .download}

Microservices now run far beyond web shops. The 5G core network and the RAN Intelligent Controller of Open RAN are also built from containerized services, and Kubernetes often manages them. Kubernetes exposes many settings, such as autoscaler thresholds, load balancing policies, and resource limits per pod. Good values depend on the application and on its traffic, and a wrong choice costs either money or latency.

A network digital twin (NDT) mirrors the current state of a cluster and predicts how it will behave next. With one, an operator can try what-if scenarios, plan capacity, optimize settings, or look for the cause of a problem without touching the live system. Most twins today rest on detailed simulators that follow each request through hand-written models of the cluster components. As clusters and traffic grow, these simulators slow down, and a twin that needs more than an hour to predict the next hour does not help with decisions that have to be made within minutes. Data-driven models learn the relation between the inputs and outputs of a component from measurements and skip most of the internal details. In return, they can run faster than real time with reasonable accuracy.

The paper argues: _data-driven approaches can give NDTs of Kubernetes clusters the speed they need, with an accuracy that is good enough for configuration decisions._
{: .info}

## Where our earlier results fit

We outline an architecture in which the twin collects measurements from the cluster, learns behavior models from them, evaluates candidate configurations with these models, and applies the best one. Our earlier results fit into it at different places:

- **Application behavior.** In [KAPETÁNIOS](/ml_systems/Kapetanios-Kubernetes-Digital-Twin), a learned profile of the CPU cost of requests drove simulations that cut the requested pod seconds by 37%, with request latency almost unchanged.
- **Load balancer behavior.** In [our load balancer study](/ml_systems/Can-We-Machine-Learn-Network-Function-Behavior), predicting the final pod choice of the NGINX ingress controller failed because of a random step in its logic. Learning its internal EWMA scores worked, and the model ranked pods correctly for 44.3% of requests, against about 14% for a random ranking.
- **Autoscaler operation.** [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling) showed that learning can improve a Kubernetes component directly. It switches between forecast and reaction, and it retrains the forecast when demand shifts for a longer time.

The first two model parts of the cluster for the twin. The third one goes a step further and puts a learned model inside the control loop of the cluster itself.

## An open question

Writing these results side by side made one gap in our earlier work quite visible to me. Once we can learn single components, should a twin model the cluster component by component, or should it learn the whole system at once?

A twin built from components is easy to reason about, since a change in one part of the cluster means replacing one model. A single model of the whole system may be faster, and it avoids errors that travel from one learned component into the next. The choice affects accuracy, speed, and the effort of keeping the twin up to date. We look at this trade-off in our next paper.
