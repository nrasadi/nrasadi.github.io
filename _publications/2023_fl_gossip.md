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
bibtex: "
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
"
misc:
    - title: "Acceptance Rate: 35%"
summary: "AdaStair and AdaLoss adapt each client's learning rate in decentralized gossip federated learning on microcontrollers, raising accuracy and cutting traffic."
problem: "Gossip protocols keep decentralized federated learning cheap, but random model exchange slows convergence and lowers accuracy. This matters most on resource-constrained IoT devices."
contributions: ["AdaStair, a static learning-rate schedule, and AdaLoss, a dynamic per-client method that adapts the learning rate without a central server.", "A modified GossipFL protocol with quantization.", "Evaluation in simulation and on microcontrollers in a partial Wi-Fi ad-hoc mesh network."]
results: ["Up to 19% higher accuracy and up to 57% lower communication cost with quantization, compared with a segmented gossip method."]
cite_when: "Cite for adaptive learning rates in decentralized federated learning, gossip learning on microcontrollers, and communication reduction with quantization in IoT mesh networks."
---
With the increasing number of internet of things devices and the ability to enhance data privacy using federated learning (FL), there is a growing interest in exploring FL on resource-constrained devices. Centralized FL uses a central server (CS), which can lead to privacy issues, poor scalability, and high communication costs. To address these challenges, decentralized federated learning (DFL) has been proposed, which allows FL without a CS. To keep the communication cost low in DFL the gossip protocol can be used, where random clients exchange their models. However, this may result in slower convergence and lower accuracy. To overcome these limitations, we present AdaStair, a static method, and AdaLoss, a dynamic method that adaptively adjusts the learning rate of each client in a decentralized manner. Additionally, we modify the communication protocol of GossipFL and add quantization to further reduce the communication cost. We demonstrate the robustness of these methods in both simulations and real-world evaluations using microcontroller units in a partial WiFi ad-hoc mesh network. Our experimental results show that AdaStair and AdaLoss can improve accuracy up to 19 % and reduce communication costs by up to 57 % using a quantization scheme compared to a segmented gossip method.
