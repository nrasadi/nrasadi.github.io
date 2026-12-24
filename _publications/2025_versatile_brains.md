---
title: "Enabling a Secure and Resilient Internet of Everything: A Multi-Layer Non-Cryptocurrency Blockchain Approach"
seo_title: "Versatile Network: Fee-Free Blockchain for IoT and IoE (BRAINS 2025)"
slug: "blockchain-internet-of-everything"
topic: "Security and privacy"
tags: "Internet of Everything, Blockchain, Non-Cryptocurrency, P2P, Web 4.0, Security, Resiliency"
authors: "Porya Elahi Kheibary, Navidreza Asadi, Wolfgang Kellerer"
type: "c"
place: "IEEE BRAINS 2025 Conference"
date: "2025/11/01"
# status: "s"
# award: ""
pdf: "files/papers/NavidrezaAsadi_BRAINS2025_Versatile.pdf"
# link: ""
bibtex: |
  @inproceedings{kheibary2025versatile,
  title={Enabling a Secure and Resilient Internet of Everything: A Multi-Layer Non-Cryptocurrency Blockchain Approach},
  author={Kheibary, Porya Elahi and Asadi, Navidreza and Kellerer, Wolfgang},
  booktitle={IEEE BRAINS 2025},
  year={2025}
  }
summary: "Versatile Network is a blockchain without a cryptocurrency for the Internet of Everything. Data streams stay local and free, and validators keep the shared state."
problem: "Devices in the Internet of Everything are split across vendor platforms and central clouds. Public blockchains remove the central owner but add a fee and a delay to every interaction."
contributions: ["A three-layer design that separates local peer-to-peer data streams from global state validation.", "Intent-based discovery that lets devices from different vendors find and use one another's services.", "Sybil resistance from resource quotas and shared validation duties instead of tokens.", "Direct integration with HTTP, TCP, and UDP without oracles."]
results: ["Against Ethereum, Solana, and IPFS, it needs no fee per interaction and connects to outside systems natively.", "Microcontrollers join as regular members, and capacity grows with local bandwidth instead of global transactions per second."]
cite_when: "Cite for blockchains without a cryptocurrency, fee-free infrastructure for IoT and IoE, and intent-based interoperability between devices."
teaser:
  src: /statics/photos/papers/blockchain-internet-of-everything.png
  alt: "Three stacked boxes, the validator layer on top, the network routing layer in the middle, and the layer of IoE devices at the bottom, linked by policies and data streams"
  caption: "Figure 1 of the paper. Data streams stay in the lower layers, and validators keep the global state."
---
The Internet of Everything (IoE) remains fragmented by vendor-specific stacks, centralized bottlenecks, and the economic friction of transaction-fee-based blockchains. We present Versatile Network, a multi-layer, non-cryptocurrency blockchain architecture that separates high-volume peer-to-peer (P2P) data streams from global state validation. An intent-based communication model enables seamless interoperability among heterogeneous devices, while a resource-sharing framework lets constrained endpoints leverage network-wide compute and storage. Resource-based Sybil resistance and adaptive validation provide robust security without fees. Compared with Ethereum, Solana, and IPFS, Versatile Network achieves better suitability for IoE through cost-free operation, scalability, and seamless off-chain integration—positioning it as a pragmatic foundation for Web 4.0.
