---
title: "WaveSurfer - Scheduling Irregular Pulsing Attacks on Microservice Autoscaling"
slug: "wavesurfer"
featured: true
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
bibtex: |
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
seo_title: "WaveSurfer: Pulsing Attacks on Kubernetes Autoscaling (SIGCOMM 2025)"
summary: "Short traffic pulses placed on top of natural peaks make the Kubernetes autoscaler waste far more resources per attack request."
problem: "Autoscalers add replicas fast and remove them slowly to stay stable. This caution lets shaped traffic keep capacity allocated, and earlier pulsing attacks assume floods much larger than normal traffic."
contributions: ["A pulse-over-pulse pattern that leads the autoscaler to over-provision.", "A traffic-aware scheduler that aligns attack pulses with peaks in benign traffic.", "An effectiveness metric that relates extra resource use to the number of attack requests."]
results: ["Up to 5.3x higher effectiveness than a constant flood and 3.6x higher than classic on-off pulses.", "Measured on four Kubernetes nodes with three applications and two real traces."]
cite_when: "Cite when you discuss resource-exhaustion or pulsing attacks on cloud autoscaling, economic denial of sustainability, or robustness of Kubernetes autoscalers."
teaser:
  src: "/statics/photos/papers/wavesurfer.png"
  alt: "Four traffic plots comparing a constant attack, YoYo, a traffic-oblivious pattern and WaveSurfer, with benign traffic in blue and attack traffic in red"
  caption: "Figure 5 of the paper, benign and attack traffic for four attack patterns."
---
Microservice autoscaling balances service quality and operational costs through heuristic-based solutions that often overlook robustness. We adopt an adversarial perspective to expose vulnerabilities in autoscaling by identifying a near-optimal, seconds-scale traffic-aware bi-level pulsing attack scheduler that significantly outperforms traditional uniform DoS and existing pulsing attacks. Our proposed attack, which we call WaveSurfer, can exploit benign traffic patterns to increase attack effectiveness by up to 5.3x. This work highlights the urgent need for robust autoscaling mechanisms that can withstand sophisticated adversarial patterns.
