---
title: "On Abstraction Trade-Offs in Data-Driven Performance Modeling of Multi-Tier Microservices"
seo_title: "Abstraction Trade-Offs in Microservice Performance Modeling (NoF 2026)"
teaser:
  src: /statics/photos/papers/microservice-abstraction-tradeoffs.png
  alt: "Diagram of a chain of four microservices. The Joint Model links one model per service with feed-forward and feedback arrows, and the Global Model is one block that predicts mean request completion time and pod counts."
  caption: "The Joint Model and the Global Model for an example chain of microservices (Figure 1 of the paper)."
slug: "microservice-abstraction-tradeoffs"
topic: "Cloud autoscaling and digital twins"
tags: "Cloud Computing, Digital Twins, Learning (Artificial Intelligence), Resource Allocation, Kubernetes, Simulation, Prective Models, Chained Services, Performance Modeling, Data-Driven Approaches"
authors: "Răzvan-Mihai Ursu, Navidreza Asadi, Wolfgang Kellerer"
type: "c"
place: "17th International Conference on Network of the Future (NoF 2026)"
date: "2026/10/01"
# status: "a"
award: "Best Paper Award"
# pdf: ""
# link: ""
bibtex: |
  @inproceedings{ursu2026abstraction,
    title={On Abstraction Trade-Offs in Data-Driven Performance Modeling of Multi-Tier Microservices},
    author={Ursu, Răzvan-Mihai and Asadi, Navidreza and Kellerer, Wolfgang},
    booktitle={17th International Conference on Network of the Future (NoF 2026)},
    address={Rome, Italy},
    year={2026}
  }
summary: "We compare per-service and whole-application learned models that predict latency and pod counts of chained Kubernetes microservices."
problem: "Request-level simulation of microservice control planes such as the 5G core becomes too slow at scale. Whether data-driven models still work for chained services with autoscaling is unclear."
contributions: ["The Joint Model, which chains one forecasting model per service along the call graph.", "The Global Model, which predicts latency and pod counts of the whole application with one model.", "An evaluation on BookInfo and Online Boutique with LSTM and Lag-Llama backends."]
results: ["Both models reach end-to-end latency errors below 4.3 ms for BookInfo and below 21.7 ms for Online Boutique.", "In the Joint Model, errors in predicted traffic between services propagate along the call chain.", "Best Paper Award at NoF 2026."]
cite_when: "Cite this work for data-driven performance modeling of microservices, digital twins for 5G core and O-RAN control planes, or the choice between modular and global system models."
---
Microservice architectures underpin modern cloud-native network control planes, including the 5G Core Network and the O-RAN RAN Intelligent Controller, where efficient operation is essential for meeting performance targets, while reducing costs at scale. Improving this efficiency requires tools that let operators reason about system behavior before committing to a configuration. Despite being a straightforward solution, traditional request-level simulation approaches quickly become too slow for large-scale systems, due to the high number of concurrent requests. Data-driven performance models have emerged as a high-level, more scalable alternative: they use machine learning (ML) to learn input-output relationships between Key Performance Metrics (KPMs) directly from observed system behavior. Before applying such approaches to critical network control planes, it is important to understand how they generalize beyond individual microservices, to even simple multi-tier architectures with inter-service dependencies and per-service autoscaling.
In this work, we propose and evaluate two data-driven end-to-end modeling approaches for multi-tier applications, named the Joint Model and the Global Model, which differ in their degree of architectural abstraction. Both approaches are designed to predict operational KPMs, including end-to-end request completion time and resource consumption over long horizons. We evaluate their accuracy across two representative microservice applications, with two underlying ML model families.
Our results show that the Joint Model and Global Model achieve comparable predictive performance and are relatively insensitive to the choice of forecasting model. The Joint Model offers greater modularity and flexibility, but is more sensitive to inaccuracies in inter-service traffic prediction, which can propagate along the function call chain. The Global Model exhibits similar accuracy, but requires retraining when services change. Overall, our findings suggest that a Joint Model approach is better suited for accurate and modular performance modeling, provided that inter-service traffic is represented accurately.
