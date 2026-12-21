---
title: "WaveSurfer - Scheduling Irregular Pulsing Attacks on Microservice Autoscaling"
slug: "wavesurfer"
topic: "Cloud autoscaling and digital twins"
doi: "10.1145/3744969.3748419"
tags: "Cloud Computing, Deep Learning, Distributed Systems, Adversarial Benchmarking, Containers, Orchestration, Scalability, Attacks, Anti-Patterns, Microservices, Autoscaling, ML Applications, Performance Evaluation, Resource Allocation"
authors: "Navidreza Asadi, Răzvan-Mihai Ursu, Johannes Zerwas, Leon Wong, Wolfgang Kellerer"
type: "c"
place: "ACM SIGCOMM 2025 Posters and Demos"
date: "2025/09/10"
# status: "a"
# award: "Best Poster Award"
pdf: "https://dl.acm.org/doi/pdf/10.1145/3744969.3748419"
link: "https://dl.acm.org/doi/10.1145/3744969.3748419"
bibtex: "
@inproceedings{asadi2025wavesurfer,
  title={WaveSurfer - Scheduling Irregular Pulsing Attacks on Microservice Autoscaling},
  author = {Asadi, Navidreza and Ursu, Răzvan-Mihai and Zerwas, Johannes and Wong, Leon and Kellerer, Wolfgang},
  conference={ACM SIGCOMM 2025},
  year={2025},
  publisher={Association for Computing Machinery},
  isbn = {9798400720260},
  address = {New York, NY, USA},
  url = {https://doi.org/10.1145/3744969.3748419},
  doi = {10.1145/3744969.3748419},
}
"
summary: "WaveSurfer schedules short traffic pulses around the reaction times of microservice autoscalers, making attacks up to 5.3x more effective."
problem: "Microservice autoscalers balance quality and cost with heuristics that rarely consider adversaries. Pulsing traffic that is timed to the controller can exploit them."
contributions: ["A near-optimal, traffic-aware, bi-level pulsing attack scheduler at seconds scale."]
results: ["Up to 5.3x higher attack effectiveness by exploiting benign traffic, clearly ahead of uniform DoS and earlier pulsing attacks."]
cite_when: "Cite for pulsing or low-rate attacks on autoscaling, economic denial of sustainability in the cloud, and robustness of Kubernetes autoscalers."
---
Microservice autoscaling balances service quality and operational costs through heuristic-based solutions that often overlook robustness. We adopt an adversarial perspective to expose vulnerabilities in autoscaling by identifying a near-optimal, seconds-scale traffic-aware bi-level pulsing attack scheduler that significantly outperforms traditional uniform DoS and existing pulsing attacks. Our proposed attack, which we call WaveSurfer, can exploit benign traffic patterns to increase attack effectiveness by up to 5.3x. This work highlights the urgent need for robust autoscaling mechanisms that can withstand sophisticated adversarial patterns.
