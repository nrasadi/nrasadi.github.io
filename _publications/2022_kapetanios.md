---
title: "KAPETÁNIOS: Automated Kubernetes Adaptation through a Digital Twin"
seo_title: "KAPETÁNIOS: Digital Twin for Kubernetes Autoscaler Tuning (NoF 2022)"
teaser:
  src: /statics/photos/papers/kapetanios.png
  alt: "Architecture diagram with a production cluster, a canary cluster with measurement sidecars, the digital twin with measurements, ML, and learned behaviors, the translator, the HPAEvolver, and the simulation."
  caption: "The main components of KAPETÁNIOS and the flow of data, requests, models, and control (Figure 1 of the paper)."
slug: "kapetanios"
topic: "Cloud autoscaling and digital twins"
doi: "10.1109/NoF55974.2022.9942649"
tags: "Kubernetes, Digital Twin, Machine Learning, Horizontal Pod Autoscaler"
authors: "Johannes Zerwas, Patrick Krämer, Răzvan-Mihai Ursu, Navidreza Asadi, Phil Rodgers, Leon Wong, Wolfgang Kellerer"
date: "2022/10"
type: "c"
place: "13th International Conference on Network of the Future (NoF)"
link: "https://ieeexplore.ieee.org/abstract/document/9942649"
pdf: "https://mediatum.ub.tum.de/doc/1688820/gim5xe6m2sd5ayda00gc07ntw.TUM_paper_nof2022(1).pdf"
bibtex: |
  @inproceedings{zerwas2022kapetanios,
    title={KAPETANIOS: Automated Kubernetes Adaptation through a Digital Twin},
    author={Zerwas, Johannes and Kraemer, Patrick and Ursu, Razvan-Mihai and Asadi, Navidreza and Rodgers, Phil and Wong, Leon and Kellerer, Wolfgang},
    booktitle={2022 13th International Conference on Network of the Future (NoF)},
    pages={1--3},
    year={2022},
    organization={IEEE},
    doi={10.1109/NoF55974.2022.9942649}
  }
summary: "A demo in which a Kubernetes cluster learns its workload in a digital twin and retunes its autoscaler, cutting requested pod seconds by about 37%."
problem: "Autoscaler settings tuned for one workload become inefficient when the application or its traffic changes. Finding new settings by hand on a live cluster is slow and risky."
contributions: ["A canary cluster with sidecars that record request times and CPU load at high resolution.", "A digital twin that learns workload models with machine learning and feeds them into simulations.", "An HPAEvolver that searches HPA settings in simulation and applies the best one to the cluster."]
results: ["Requested pod seconds drop by about 37%, from about 476 s to about 298 s.", "The average request completion time stays at about 0.07 s."]
cite_when: "Cite this work for digital twins of Kubernetes clusters, automated tuning of the Horizontal Pod Autoscaler, or self-adapting cloud infrastructure."
---
We present a self-operating Kubernetes (K8s) cluster that uses digital twinning and machine learning to autonomously adapt its Horizontal Pod Autoscaler (HPA) to workload changes. The demo uses a digital twin of a K8s cluster to gather performance statistics and learn a model for the workload. With the model, the cluster autonomously adjusts HPA parameters for better performance. The demo illustrates this process and shows that the requested pod seconds decrease by ∼37%, while the request latency stays mostly unaffected.