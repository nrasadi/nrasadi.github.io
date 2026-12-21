---
title: "Adaptive Decentralized Federated Gossip Learning for Resource-Constrained IoT Devices"
slug: "decentralized-federated-gossip-learning"
topic: "Edge and tiny ML"
doi: "10.1145/3630048.3630181"
tags: "Decentralized Federated Learning, Gossip Learning, Communication Efficient, Embedded Systems, Microcontroller, Adaptive Learning Rate"
authors: "Lars Wulfert, Navidreza Asadi, Wen-Yu Chung, Christian Wiede, Anton Grabmaier"
type: "c"
place: "ACM CoNEXT Distributed ML Workshop 2023"
date: "2023/12/02"
# status: "a"
pdf: https://dl.acm.org/doi/pdf/10.1145/3630048.3630181
link: "https://dl.acm.org/doi/10.1145/3630048.3630181"
bibtex: |
  @inproceedings{10.1145/3630048.3630181,
    author = {Wulfert, Lars and Asadi, Navidreza and Chung, Wen-Yu and Wiede, Christian and Grabmaier, Anton},
    title = {Adaptive Decentralized Federated Gossip Learning for Resource-Constrained IoT Devices},
    year = {2023},
    isbn = {9798400704475},
    publisher = {Association for Computing Machinery},
    address = {New York, NY, USA},
    url = {https://doi.org/10.1145/3630048.3630181},
    doi = {10.1145/3630048.3630181},
    pages = {27–33},
    numpages = {7},
    keywords = {decentralized federated learning, communication efficient, microcontroller, adaptive learning rate, embedded systems, gossip learning},
    series = {DistributedML 2023}
  }
misc:
    - title: "Acceptance Rate: 35%"
summary: "We adapt the learning rate on each device so that microcontrollers can train one model by gossip, with no server, higher accuracy, and less traffic."
problem: "Gossip keeps decentralized federated learning cheap, since a device sends its model to a few random peers. The random exchange slows convergence and lowers accuracy, and microcontrollers with little memory and a shared radio feel this most."
contributions: ["AdaStair, a schedule that halves the learning rate at fixed fractions of training.", "AdaLoss, a schedule that halves the learning rate on a device when its local loss stops improving.", "A push-based variant of GossipFL with asynchronous aggregation and 16-bit or 8-bit quantization.", "Tests in simulation and on ESP32 boards in a partial Wi-Fi ad-hoc mesh."]
results: ["Up to 19% higher accuracy and up to 57% less communication than the segmented gossip method GossipFL.", "On MNIST with ten boards, AdaLoss with 8-bit segments sends about 24 MB, close to a quarter of the 86 MB GossipFL needs."]
cite_when: "Cite this paper for adaptive learning rates in decentralized federated learning, or for gossip learning and quantized model exchange on microcontrollers."
seo_title: "Adaptive Gossip Learning on Microcontrollers (DistributedML 2023)"
teaser:
  src: /statics/photos/papers/decentralized-federated-gossip-learning.png
  alt: "Three line plots of F1-score over 1000 training rounds for AdaLoss, AdaStair, and GossipFL, one for each starting learning rate."
  caption: "Figure 1 of the paper compares AdaStair and AdaLoss with GossipFL at three starting learning rates."
---
With the increasing number of internet of things devices and the ability to enhance data privacy using federated learning (FL), there is a growing interest in exploring FL on resource-constrained devices. Centralized FL uses a central server (CS), which can lead to privacy issues, poor scalability, and high communication costs. To address these challenges, decentralized federated learning (DFL) has been proposed, which allows FL without a CS. To keep the communication cost low in DFL the gossip protocol can be used, where random clients exchange their models. However, this may result in slower convergence and lower accuracy. To overcome these limitations, we present AdaStair, a static method, and AdaLoss, a dynamic method that adaptively adjusts the learning rate of each client in a decentralized manner. Additionally, we modify the communication protocol of GossipFL and add quantization to further reduce the communication cost. We demonstrate the robustness of these methods in both simulations and real-world evaluations using microcontroller units in a partial WiFi ad-hoc mesh network. Our experimental results show that AdaStair and AdaLoss can improve accuracy up to 19 % and reduce communication costs by up to 57 % using a quantization scheme compared to a segmented gossip method.
