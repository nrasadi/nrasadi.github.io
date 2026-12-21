---
title: "KAPETÁNIOS: Automated Kubernetes Adaptation through a Digital Twin"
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
bibtex: "
@inproceedings{zerwas2022kapetanios,
  title={KAPETANIOS: Automated Kubernetes Adaptation through a Digital Twin},
  author={Zerwas, Johannes and Kraemer, Patrick and Ursu, Razvan-Mihai and Asadi, Navidreza and Rodgers, Phil and Wong, Leon and Kellerer, Wolfgang},
  booktitle={2022 13th International Conference on Network of the Future (NoF)},
  pages={1--3},
  year={2022},
  organization={IEEE},
  doi={10.1109/NoF55974.2022.9942649}
}
"
summary: "A demo of a Kubernetes cluster that uses a digital twin and machine learning to tune its Horizontal Pod Autoscaler, cutting pod seconds by about 37%."
problem: "Horizontal Pod Autoscaler settings that fit one workload perform poorly when the workload changes, and tuning them by hand on a live cluster is risky."
contributions: ["A digital twin of the cluster that gathers performance statistics and learns a workload model.", "Automatic adjustment of HPA parameters from that model."]
results: ["About 37% fewer requested pod seconds with request latency mostly unaffected."]
cite_when: "Cite for digital twins of Kubernetes clusters, automated autoscaler tuning, and self-operating cloud infrastructure."
---
We present a self-operating Kubernetes (K8s) cluster that uses digital twinning and machine learning to autonomously adapt its Horizontal Pod Autoscaler (HPA) to workload changes. The demo uses a digital twin of a K8s cluster to gather performance statistics and learn a model for the workload. With the model, the cluster autonomously adjusts HPA parameters for better performance. The demo illustrates this process and shows that the requested pod seconds decrease by ∼37%, while the request latency stays mostly unaffected.