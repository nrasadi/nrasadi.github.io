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

A dashboard tells you what happened. It shows the latency spike after the replica count jumped, and it lets you set an alarm for next time. It cannot tell you which traffic will cause the next spike. For an autoscaler, that question matters a lot, because its reaction depends on the exact shape of the traffic it sees.

[Our paper at the ACM SIGCOMM 2025 workshop on Next-Generation Network Observability](/publication/simurgh) presents Simurgh, a tool that looks for such traffic before users send it. Răzvan-Mihai Ursu and I share first authorship.

## From passive monitoring to active search

In earlier work we built models of Kubernetes clusters to tune their autoscalers. The [KAPETÁNIOS demo](/ml_systems/Kapetanios-Kubernetes-Digital-Twin) used a digital twin for this purpose, and [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling) renewed its demand forecast after lasting shifts. Both assume the traffic is ordinary. Simurgh asks the opposite question. Which request patterns push an autoscaler into poor decisions, so that a service either violates its service-level objective (SLO) or pays for many idle replicas?

The search space is huge. If a test lasts T seconds and the request rate can take I values per second, there are I to the power T patterns. Random stress tests and chaos engineering sample a tiny corner of this space.

## How Simurgh narrows the search

We cut the space with four heuristics that follow from how autoscalers work. The influence of past traffic fades after a few minutes, so we split a long run into short episodes. An autoscaler reads metrics only every 15 to 60 seconds, so we keep the rate constant between two readings. Nearby request rates lead to nearly identical scaling decisions, so we round rates to a small set of levels. A fourth, optional heuristic uses known autoscaler behavior and turns the search into a gray-box one. For example, the default Kubernetes autoscaler waits about five minutes before it removes replicas, and the search can focus on the periods where scale-in decisions happen.

Simurgh then runs many copies of the system in parallel. Each copy has its own agent with a local optimizer and a metrics collector, and a global controller merges what the agents learn. An objective function with tunable weights combines replica seconds, the number of requests sent, SLO violations, and median latency. Operators can stress cost, performance, or both.

We tested three optimizers on 32 nodes. Random search stands for chaos engineering, Bayesian optimization (BO) models the objective with a Gaussian process, and A3C is a distributed reinforcement learning (RL) method with an LSTM layer. A run of 1000 iterations in parallel takes about ten hours. The applications are a matrix multiplication service and a dynamic web application.

## What the agents found

BO finds better patterns than random search and reaches high scores in fewer iterations when the gray-box heuristic is off. RL wins on the cost-only objective, yet falls behind on the other two.

The heuristics help in a clear way. Rounding the patterns in time and level raises the cost objective, although the smoother traffic lowers the SLO-only objective from 0.39 to 0.23. Adding the gray-box heuristic lifts every objective, and the cost-only score climbs from 0.53 to 0.67. The agents then concentrate bursts on moments when the cluster has just scaled down.

The patterns also travel well. BO patterns from the small setup still beat random search on a cluster more than ten times larger, and they transfer from matrix multiplication to the web application once we scale the load by 40. Both services face one autoscaler with shared dynamics, and this explains the transfer.

The name comes from a Persian legend in which thirty birds (si morgh) search together and find the Simurgh in themselves. Our thirty birds are parallel agents, and what they find is a list of weak spots that operators can fix before an unlucky traffic day reveals them.
