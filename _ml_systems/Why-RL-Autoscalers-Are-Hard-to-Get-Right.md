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

Autoscaling adjusts the number of replicas of a service to follow demand, so that latency stays within the service-level objective (SLO) while the operator pays for as few resources as possible. In Kubernetes, the default is the Horizontal Pod Autoscaler (HPA), a threshold rule on CPU utilization. Reinforcement learning (RL) looks like a natural replacement, since an agent can learn the trade-off between latency and cost from experience instead of hand-tuned thresholds, and quite a few papers report good results in the lab. Production clusters, however, still run threshold rules.

[Challenges in Designing Robust RL-Based Autoscalers](/publication/rl-autoscaler-challenges), ACM SOSP 2025 PACMI Workshop
{: .download}

In this workshop paper, written with Dalal Ali as co-first author, the question we ask is: _why do RL autoscalers that work in the lab rarely make it into real clusters?_
{: .info}

Our short answer is that the trouble comes mostly from the system around the agent and much less from the learning algorithm.

## Setup

We built two autoscalers with Proximal Policy Optimization (PPO), a widely used RL algorithm. The first one scales a CPU-bound matrix multiplication service under a 30-minute FIFA World Cup trace and has three actions (add one replica, remove one, or wait). The second one scales a YOLOv5 object detection service with a larger action space, and we trained it on two days of Huawei cloud traces. Both agents get a reward for high CPU utilization, few replicas, and a 90th percentile latency under the SLO.

## What goes wrong

We observe three problems.

**Drift.** Small changes in the workload confuse the first agent. When we increase the amplitude of the trace by 25%, its SLO violations rise to 17.5%, while the HPA stays between 6.5% and 8.5% at its three targets. Bursty load and heavier requests cause similar trouble. Moving the agent to a node pool with the same CPU and memory but a different architecture also makes it unstable, even after retraining. I find this last case the most telling, because on paper nothing relevant has changed.

**Orchestration interference.** Kubernetes runs its own control loops next to the agent, and readiness probes, slow container starts and restarts are outside the agent's control. In the object detection runs, the agent counts pods that are running but cannot serve yet. It sees high CPU and believes the service already has enough capacity. SLO violations average 81.8% in this run, and latency sometimes reaches the 1-second timeout while the agent keeps scaling.

**Late and unreliable metrics.** We raised the scraping interval of the ingress controller from 5 to 30 seconds. The agent then receives stale or missing values and its scaling becomes erratic, with far more SLO violations than with fresh metrics. We also found that metrics exported from inside the application often fail under stress, and metrics from the ingress are more stable.

## Autoscaling is a POMDP

A new pod may need half a minute to pass its readiness probe and join the service, and by the time the agent reads CPU, the number can be twenty seconds old. Meanwhile, the agent has already taken two more actions, so when latency finally drops, it cannot tell which action earned the reward. These effects break three assumptions that most RL methods rely on, namely a stationary environment, a fully observable state, and fast feedback. In other words, autoscaling is a Partially Observable Markov Decision Process (POMDP), and not the plain Markov Decision Process that most autoscaling papers assume.

A few notes on what this means in practice:

- Agents need memory, for example an LSTM inside PPO, so that they can infer the hidden state from the history of observations.
- Inputs should be normalized and conditioned on ready replicas, not on running ones.
- Metrics should come from decoupled components such as gateways, ingress controllers, or service mesh sidecars.
- The paper continues a thread in our work. [HYPA](/ml_systems/HYPA-Hybrid-Kubernetes-Pod-Autoscaling) already retrained its forecast when demand shifted, and our [network digital twins](/ml_systems/Data-Driven-Network-Digital-Twins-for-Kubernetes) gave learning methods a safe place to train.
- Our recent work on [shaped traffic](/ml_systems/WaveSurfer-Pulsing-Attacks-on-Autoscalers) adds one more reason to care, since an agent that misreads its state is also easier to push around.
