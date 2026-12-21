---
title: "Why Reinforcement Learning Autoscalers Struggle in Real Clusters"
description: "Two PPO autoscalers on Kubernetes show how drift, pod readiness delays and late metrics break RL assumptions and make autoscaling a POMDP problem."
date: 2025-10-28
categories:
  - Paper
tags: [Reinforcement Learning, Autoscaling, Kubernetes, POMDP, ML for Systems]
paper_slug: rl-autoscaler-challenges
photo:
  link: /statics/photos/posts/rl-autoscaler-challenges.svg
  alt: "A confused cartoon robot pulls a lever next to an hourglass and a monitor with a late metric line, while sleepy containers sit behind a foggy window under a storm cloud"
visible: true
---

Picture an agent that adds a replica because latency is high. The new pod starts, waits for its readiness probe, and joins the service half a minute later. Meanwhile the metrics pipeline reports CPU numbers from twenty seconds ago, and the agent has already taken two more actions. When latency finally drops, the agent cannot tell which of its actions earned the reward.

Reinforcement learning (RL) is a natural fit for autoscaling on paper. An agent can learn to balance latency and cost from experience, with no hand-tuned thresholds. Many papers show good results in the lab. Production clusters, however, still run threshold-based autoscalers. [Our paper at the SOSP 2025 workshop on Practical Adoption Challenges of ML for Systems (PACMI)](/publication/rl-autoscaler-challenges), with Dalal Ali as co-first author, argues that the gap comes from the system around the agent more than from the learning algorithm.

## Two agents, three problems

We built two autoscalers with Proximal Policy Optimization (PPO), a widely used RL algorithm. The first scales a CPU-bound matrix multiplication service under a 30-minute FIFA World Cup trace, with three actions (add one replica, remove one, or wait). The second scales a YOLOv5 object detection service, trained on two days of Huawei cloud traces, with a larger action space. Both use a reward that values CPU utilization, few replicas, and a 90th percentile latency under the SLO.

With these agents, we observed three problems.

**Drift.** Small changes in the workload confuse the first agent. With 25% higher amplitude, its SLO violations rise to 17.5%, while the Kubernetes HPA stays between 6.5% and 8.5% at its three targets. Bursty load and heavier requests cause similar trouble. Moving the agent to a node pool with the same CPU and memory but a different architecture also makes it unstable, even after retraining.

**Orchestration interference.** Kubernetes runs its own control loops. Readiness probes, slow container starts, and restarts happen outside the agent's control. In our object detection runs, the agent counts pods that run but cannot yet serve. It sees high CPU and believes the service has capacity. SLO violations average 81.8% in this run, and latency sometimes reaches the 1-second timeout while the agent keeps scaling.

**Late and unreliable metrics.** We raised the scraping interval of the ingress controller from 5 to 30 seconds. The agent then receives stale or missing values and its scaling becomes erratic, with far more SLO violations than with fresh metrics. We also found that metrics from inside the application often fail under stress, and that metrics from the ingress are more stable.

## A different model of the problem

Together, these effects break three core RL assumptions, namely a stationary environment, a fully observable state, and fast feedback. The agent sees "running pods", but the true state is "ready pods". It acts now, and the effect appears later. For this reason, we argue that autoscaling is a Partially Observable Markov Decision Process (POMDP), not the plain Markov Decision Process that most autoscaling papers assume.

This view leads to concrete design advice. Agents need memory, for example an LSTM inside PPO, so that they can infer hidden state from the history of observations. Their inputs should be normalized and conditioned on ready replicas. Metrics should come from decoupled components such as gateways, ingress controllers, or service mesh sidecars.

The paper fits a thread in our work. [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling) already retrained its forecast when demand shifted, and our [network digital twins](/ml_systems/Data-Driven-Network-Digital-Twins-for-Kubernetes) gave learning methods a safe place to train. Our recent work on [shaped traffic](/ml_systems/WaveSurfer-Pulsing-Attacks-on-Autoscalers) adds one more reason to care, because an agent that misreads its state is also easier to push around.
