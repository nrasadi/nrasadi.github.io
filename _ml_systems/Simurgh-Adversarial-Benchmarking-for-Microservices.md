---
title: "Simurgh: Searching for Traffic That Makes Autoscalers Misbehave"
description: "Simurgh lets parallel agents search for traffic patterns that raise cost or SLO violations of Kubernetes autoscalers, tested with BO, RL and random search."
date: 2025-09-16
categories:
  - Paper
tags: [Kubernetes, Autoscaling, Adversarial Benchmarking, Bayesian Optimization, Observability]
paper_slug: simurgh
photo:
  link: /statics/photos/posts/simurgh.svg
  alt: "A large cartoon bird guides four small birds, each sitting on a cluster box with a different traffic pattern, and one box shows a red alarm"
visible: true
---

Observability tools for microservices are mostly passive. They collect metrics, logs, and traces, show what happened after a latency spike, and let operators set alarms for the next time. They do not tell which traffic will cause the next spike. For an autoscaler this matters, since its reaction depends on the exact shape of the traffic it sees.

[Simurgh: Multi-Agent Adversarial Benchmarking for Proactive Microservice Observability](/publication/simurgh), ACM SIGCOMM 2025 Workshop on Next-Generation Network Observability
{: .download}

Our earlier work, such as the [KAPETÁNIOS demo](/ml_systems/Kapetanios-Kubernetes-Digital-Twin) and the hybrid autoscaler [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling), tuned or improved autoscalers under ordinary traffic. With Simurgh we look at the other side. Răzvan-Mihai Ursu and I share first authorship of this paper.

The question we ask is: _which request patterns push an autoscaler into poor decisions, so that a service either violates its service-level objective (SLO) or pays for many idle replicas?_
{: .info}

The search space is huge. If a test lasts T seconds and the request rate can take I values per second, there are I to the power T patterns, and random stress tests or chaos engineering only sample a tiny corner of it.

## How it works

We shrink the space with four heuristics that follow from how autoscalers work:

- The influence of past traffic fades after a few minutes, so we split a long run into short episodes.
- An autoscaler reads metrics only every 15 to 60 seconds, so we keep the rate constant between two readings.
- Nearby request rates lead to nearly identical scaling decisions, so we round rates to a small set of levels.
- An optional fourth heuristic uses known autoscaler behavior and makes the search gray-box. For example, the default Kubernetes autoscaler waits about five minutes before it removes replicas, and the search can focus on the periods where scale-in decisions happen.

Simurgh then runs many copies of the system in parallel. Each copy has its own agent with a local optimizer and a metrics collector, and a global controller merges what the agents learn. The objective function combines replica seconds, the number of requests sent, SLO violations, and median latency with tunable weights, so operators can stress cost, performance, or both.

We tested three optimizers on 32 nodes. Random search stands for chaos engineering, Bayesian optimization (BO) models the objective with a Gaussian process, and A3C is a distributed reinforcement learning (RL) method with an LSTM layer. A run of 1000 iterations in parallel takes about ten hours. The applications are a matrix multiplication service and a dynamic web application.

## Results

BO finds better patterns than random search, and with the gray-box heuristic off it also gets to high scores in fewer iterations. RL wins on the cost-only objective and falls behind on the other two.

The heuristics help, with one trade-off. Rounding the patterns in time and level raises the cost objective, although the smoother traffic lowers the SLO-only objective from 0.39 to 0.23. Adding the gray-box heuristic lifts every objective, and the cost-only score climbs from 0.53 to 0.67. In this case the agents concentrate their bursts on moments right after the cluster has scaled down. I find this part the most interesting, as it is pretty much what a careful attacker would do by hand.

The patterns also transfer. BO patterns from the small setup still beat random search on a cluster more than ten times larger, and they move from matrix multiplication to the web application once we scale the load by 40. Both services face one autoscaler with the same dynamics, which explains the transfer.

A short note on the name: in a Persian legend, thirty birds (si morgh) search together and find the Simurgh in themselves. In our case the birds are parallel agents, and what they find is a list of weak spots that operators can fix in advance.
