---
title: "Comparative Performance and Cost Analysis of Computer Vision in Edge-Cloud Continuum"
slug: "edge-cloud-computer-vision-cost"
topic: "Edge and tiny ML"
doi: "10.1145/3769696.3771218"
tags: "Edge Computing, Deep Learning, Distributed Systems, Distributed Deep Learning, Efficient Deep Learning, Scalable Deep Learning, Early Exit, Split Computing"
authors: "Hongyu Guo, Navidreza Asadi, Giovanni Bartolomeo, Patrick Laufer, Jörg Ott, Wolfgang Kellerer"
type: "c"
place: "ACM CoNEXT ECCAI 2025"
date: "2025/12/01"
# status: "a"
pdf: "https://dl.acm.org/doi/pdf/10.1145/3769696.3771218"
link: "https://dl.acm.org/doi/10.1145/3769696.3771218"
bibtex: |
  @inproceedings{10.1145/3769696.3771218,
  author = {Guo, Hongyu and Asadi, Navidreza and Bartolomeo, Giovanni and Laufer, Patrick and Ott, Jörg and Kellerer, Wolfgang},
  title = {Comparative Performance and Cost Analysis of Computer Vision in Edge-Cloud Continuum},
  year = {2025},
  isbn = {9798400722424},
  publisher = {Association for Computing Machinery},
  address = {New York, NY, USA},
  url = {https://doi.org/10.1145/3769696.3771218},
  doi = {10.1145/3769696.3771218},
  pages = {30–37},
  numpages = {8},
  keywords = {edge–cloud collaboration, computer vision, cv deployment, cloud services, split computing, early exiting},
  location = {Hong Kong},
  series = {ECCAI '25}
  }
summary: "Measured latency, accuracy, and cost of a computer vision service in four edge-cloud deployments on AWS and Vodafone Wavelength zones in Germany."
problem: "Teams moving AI services to the cloud must choose between cloud, edge, and hybrid deployments, serverless or server-based, without clear measurements of the trade-offs."
contributions: ["Real-world experiments across Germany on AWS Availability Zones and Vodafone Wavelength edge zones.", "Four deployment strategies, including hybrid designs with split computing and early exiting."]
results: ["Edge deployments have about 40% lower end-to-end latency on average.", "Practical guidance on which strategy fits which application scenario."]
cite_when: "Cite for edge-cloud continuum measurements, serverless versus server-based inference cost, split computing and early exit in practice, and 5G edge (Wavelength) deployments."
---
As Artificial Intelligence (AI) applications increasingly migrate to the cloud, selecting appropriate deployment strategies that ensure performance while minimizing cost has become a key challenge. This paper investigates the deployment of a Computer Vision workload in four representative strategies across the edge–cloud continuum. These include cloud-only, edge-only, and hybrid edge-cloud architectures, incorporating both serverless and server-based computing models. Furthermore, we investigate the feasibility of integrating advanced techniques such as Split Computing and Early Exiting within hybrid architectures. We conduct real-world experiments throughout Germany on AWS cloud Availability Zones from Amazon and edge Wavelength Zones within Vodafone infrastructure. For each deployment strategy, we measure latency, accuracy, and operational cost. Our key findings reveal a 40% average lower end-to-end latency on edge deployments. We also outline the trade-offs and application scenarios for each strategy, providing practical guidance for the efficient deployment of computer vision systems in cloud/edge environments.
