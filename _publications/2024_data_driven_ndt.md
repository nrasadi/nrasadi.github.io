---
title: "Towards Data-Driven Approaches for Network Digital Twins of Microservice-Based Architectures"
seo_title: "Data-Driven Network Digital Twins for Kubernetes (WueWoWas 2024)"
teaser:
  src: /statics/photos/posts/data-driven-network-digital-twins.svg
  alt: "Cartoon of a Kubernetes ship and its dashed twin inside a mirror, with small robots carrying data blocks from the ship to the mirror."
  caption: "Illustration of a data-driven network digital twin that learns from measurements of the real cluster."
slug: "data-driven-network-digital-twins"
topic: "Cloud autoscaling and digital twins"
tags: "Cloud Computing, Digital Twins, Learning (Artificial Intelligence), Resource Allocation, Kubernetes"
authors: "Răzvan-Mihai Ursu, Navidreza Asadi, Leon Wong, Wolfgang Kellerer"
type: "c"
place: "WueWoWas '24"
date: "2024/10"
award: "Best Paper Award"
# status: "a"
bibtex: |
  @inproceedings{ursu2024towards,
    title={Towards Data-Driven Approaches for Network Digital Twins of Microservice-Based Architectures},
    author={Ursu, Răzvan-Mihai and Asadi, Navidreza and Wong, Leon and Kellerer, Wolfgang},
    booktitle={2024 KuVS Fachgespräch - Würzburg Workshop on 6G Networks (WueWoWas '24)},
    year={2024},
  }
summary: "We outline how data-driven models of applications, load balancers, and autoscalers form a network digital twin for Kubernetes clusters."
problem: "Network digital twins help operators tune Kubernetes clusters, but twins built on detailed simulators become too slow for decisions on short timescales as clusters grow."
contributions: ["An architecture that uses network digital twins to optimize Kubernetes clusters.", "A summary of our data-driven models of application and load balancer behavior.", "Results on learning-based improvements of the Horizontal Pod Autoscaler."]
results: ["Data-driven models show the potential to run faster than real time with reasonable accuracy.", "Best Paper Award at WueWoWas '24."]
cite_when: "Cite this work for an overview of data-driven network digital twins for Kubernetes and microservice-based architectures."
---
In recent years, microservice-based architectures have become widespread across the Internet. Kubernetes (K8s) is one of the most popular tools for managing such architectures, which enables access to many tunable configuration parameters for system performance optimization. Finding an optimized configuration is a task that requires accurate and fast models of the system. Network Digital Twins (NDT) represent a possible solution for creating such models, which capture a cluster's state and predict its future behavior. While NDTs can be based on simulators, with increasingly complex systems, these simulators become too slow, which makes them difficult to use for short timescale decisions. Data-driven approaches show the potential to provide reasonably accurate and faster than real-time system models. Summarizing our previous works, in this paper, we present an architecture that allows the use of NDTs for K8s cluster optimization. We present our results on the advantages of using data-driven approaches to model individual K8s behaviors. These include the behavior of the Load Balancer and the application. We also show results on how learning-based approaches can directly improve the operation of certain K8s components, such as the Horizontal Pod Autoscaler.