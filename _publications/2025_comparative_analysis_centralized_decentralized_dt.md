---
title: "Comparative Analysis Between Decentralized and Centralized Network Digital Twins of Kubernetes Clusters"
seo_title: "Centralized vs. Decentralized Digital Twins of Kubernetes (NetSoft 2025)"
teaser:
  src: /statics/photos/papers/centralized-vs-decentralized-digital-twins.png
  alt: "Axis from whitebox through graybox to blackbox, with the rule-based simulator, the decentralized twin, and the centralized twin placed along it."
  caption: "The three modeling approaches ordered by their level of abstraction (Figure 1 of the paper)."
slug: "centralized-vs-decentralized-digital-twins"
topic: "Cloud autoscaling and digital twins"
tags: "Cloud Computing, Digital Twins, Learning (Artificial Intelligence), Resource Allocation, Kubernetes"
authors: "Răzvan-Mihai Ursu, Navidreza Asadi, Johannes Zerwas, Leon Wong, Wolfgang Kellerer"
type: "c"
place: "11th IEEE International Conference on Network Softwarization (NetSoft 2025)"
date: "2025/05"
# status: "a"
# pdf: ""
# link: ""
bibtex: |
  @inproceedings{centralized_decentralized_dt2025,
    title={Comparative Analysis Between Decentralized and Centralized Network Digital Twins of Kubernetes Clusters},
    author={Ursu, Răzvan-Mihai and Asadi, Navidreza and Zerwas, Johannes and Wong, Leon and Kellerer, Wolfgang},
    booktitle={11th IEEE International Conference on Network Softwarization (NetSoft 2025)},
    year={2025},
  }
summary: "We compare a handcrafted Kubernetes simulator with two data-driven digital twins. The centralized twin is the most accurate and the fastest."
problem: "Network digital twins must predict cluster behavior faster than real time, and detailed simulators become too slow. How much abstraction a data-driven twin can use and stay accurate is not well understood."
contributions: ["A decentralized twin that replaces the load balancer, autoscaler, and delay models of a simulator with learned ones.", "A centralized twin based on a multivariate Lag-Llama model that learns the cluster as a whole.", "An evaluation of the three twins against 72 hours of measurements from a real cluster."]
results: ["Data-driven twins improve performance prediction by 18-53% over the handcrafted simulator.", "The centralized twin is 35% more accurate than the decentralized twin and two orders of magnitude faster.", "The centralized twin runs 130 times faster than real time."]
cite_when: "Cite this work for network digital twins of Kubernetes, the choice of abstraction level in data-driven performance models, or fast what-if analysis of clusters."
---
In the realm of cluster operation, continuously validating and optimizing the configuration requires access to accurate cluster behavioral models. Network Digital Twins (NDTs) have emerged as a paradigm to provide such accurate, live representations of network systems. To capture the live state, NDTs need to anticipate the cluster behavior in a faster than real-time manner. With increasingly complex clusters, classical NDTs relying on detailed handcrafted simulators become too slow to fulfill this task. Leveraging measurements from the actual system demonstrates the potential to create more highlevel, lightweight NDTs that are still fairly accurate. Nonetheless, the degree of abstraction required to create fast and accurate data-driven NDTs is not well understood. To address this, our work investigates the impact of different abstraction levels on modeling accuracy. We develop and compare three Network Digital Twins of a Kubernetes Cluster - a Twin based on a Handcrafted Simulator, a Decentralized Data-driven Twin, abstracting individual system components, and a Centralized Data-driven Twin, abstracting the system as a whole. Our results show that Data-driven Twins improve the performance prediction by 18-53% over the handcrafted one, with the Centralized Twin surpassing the Decentralized Twin in accuracy by 35% and speed by two orders of magnitude.
