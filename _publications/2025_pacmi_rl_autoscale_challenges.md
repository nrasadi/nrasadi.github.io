---
title: "Challenges in Designing Robust RL-Based Autoscalers"
slug: "rl-autoscaler-challenges"
topic: "Cloud autoscaling and digital twins"
doi: "10.1145/3766882.3767176"
tags: "Cloud Computing, Reinforcement Learning, Deep Learning, Distributed Systems, Adversarial Benchmarking, Containers, Orchestration, Scalability,  Anti-Patterns, Microservices, Autoscaling, ML Applications, Performance Evaluation, Resource Allocation, Partial Observability, Non-Stationary Environments"
authors: "Navidreza Asadi*, Dalal Ali*, Răzvan-Mihai Ursu, Wolfgang Kellerer"
type: "c"
place: "ACM SOSP 2025 Practical Adoption Challenges of ML for Systems Workshop (SOSP-PACMI '25)"
date: "2025/10/13"
status: "a"
# award: "Best Poster Award"
pdf: https://dl.acm.org/doi/pdf/10.1145/3766882.3767176
link: "https://dl.acm.org/doi/abs/10.1145/3766882.3767176"
bibtex: |
  @inproceedings{asadi2025challenges,
    title={Challenges in Designing Robust RL-Based Autoscalers},
    author={Asadi, Navidreza and Ali, Dalal and Ursu, Razvan-Mihai and Kellerer, Wolfgang},
    booktitle={ACM SOSP 2025 Proceedings of the 4th Workshop on Practical Adoption Challenges of ML for Systems},
    pages={44--49},
    year={2025}
  }
misc:
    - title: "* Equal Contribution"
seo_title: "Challenges of RL-Based Autoscalers in Kubernetes (SOSP PACMI 2025)"
summary: "Workload and system drift, orchestration delays and late metrics explain why RL autoscalers rarely reach production."
problem: "Reinforcement learning autoscalers do well in the lab, yet production clusters still use threshold rules. Real clusters break the RL assumptions of a stationary environment, a fully observable state and fast feedback."
contributions: ["Three systemic challenges: drift, orchestration interference and unreliable, delayed metrics.", "Experiments with two PPO autoscalers on matrix multiplication and YOLOv5 under real traces.", "Design advice that treats autoscaling as a POMDP, with memory, readiness-aware state and decoupled metrics."]
results: ["With 25% higher load amplitude, PPO reaches 17.5% SLO violations against 6.5-8.5% for the Kubernetes HPA.", "Pod readiness delays drive SLO violations to an average of 81.8% in the YOLOv5 run."]
cite_when: "Cite when you discuss practical limits of reinforcement learning for cloud autoscaling, partial observability in resource management, or adoption of ML for systems."
teaser:
  src: "/statics/photos/papers/rl-autoscaler-challenges.png"
  alt: "Bar chart of CPU utilization, average replicas and SLO violations of a PPO autoscaler under baseline, increased amplitude, bursty load and larger matrices"
  caption: "Figure 1 of the paper, PPO performance under workload drift."
---
Reinforcement learning (RL) offers a promising, adaptive alternative to heuristic-based autoscaling, yet its practical adoption in production environments remains negligible. In this paper, we argue that this gap between promise and practice is caused by three systemic challenges that violate fundamental RL assumptions: (i) generalization failures under workload and system drift; (ii) orchestration interference that obscures causality; and (iii) unreliable, delayed metric feedback. We substantiate these claims through an empirical study of two PPO-based autoscalers on real-world and synthetic workloads, demonstrating how these factors lead to policy instability and performance degradation. Our findings reveal that these challenges collectively frame autoscaling as a Partially Observable Markov Decision Process. We conclude that robust RL-based autoscaling requires a paradigm shift from purely algorithmic solutions toward systems-aware designs that model the partial observability and non-stationarity inherent in service autoscaling.
