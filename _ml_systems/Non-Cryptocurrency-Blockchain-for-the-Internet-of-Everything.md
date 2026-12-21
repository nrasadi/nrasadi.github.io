---
title: "Versatile Network: Fee-Free Blockchain for the Internet of Everything"
description: "Our IEEE BRAINS 2025 paper presents Versatile Network, a blockchain without a cryptocurrency that keeps device data local and removes per-message fees."
date: 2025-12-09
categories:
  - Paper
tags: [Blockchain, Internet of Everything, IoT, Peer-to-Peer Networks, Security]
paper_slug: blockchain-internet-of-everything
photo:
  link: /statics/photos/posts/blockchain-internet-of-everything.svg
  alt: "Sensors, a phone, a drone, and a factory send data through small routers on local paths, while chained validator towers watch from above next to a crossed-out coin"
visible: true
---

The Internet of Everything (IoE) is the idea that sensors, phones, machines, vehicles, and servers can all find one another and cooperate. Today, these devices mostly live in separate worlds. Each vendor brings its own protocol, middleware, and cloud backend, so connecting products from two vendors means custom integration work. Central cloud platforms also create single points of failure and collect private data in one place.

[Enabling a Secure and Resilient Internet of Everything: A Multi-Layer Non-Cryptocurrency Blockchain Approach](/publication/blockchain-internet-of-everything), IEEE BRAINS 2025
{: .download}

Blockchains remove the central owner, which is why they come up again and again in this context. Most of them, however, link every interaction to a transaction, and that brings fees and confirmation delays. For example, a temperature sensor in a factory hall may send a reading every second. As a transaction on a public chain, each reading would pay a fee and wait for the whole network to confirm it, although the reading is worth almost nothing on its own. Storage systems like IPFS spread files well, but they do not validate state or coordinate devices in real time.

This paper asks: _Can we keep what a blockchain offers, shared records that no single company controls, without paying a currency for every message?_
{: .info}

Porya Elahi Kheibary led this work, and we wrote it together with Wolfgang Kellerer. We first set six requirements for an IoE network. Among them are zero fees per interaction, data that moves locally first, support for very small devices, and security that works without tokens.

## Design

Our design, Versatile Network, separates fast data from slow state. It has three layers.

- End-user nodes, such as sensors, phones, and microcontrollers, start requests and data streams.
- Routers and relays form a local mesh. They carry peer-to-peer streams and check their integrity with sequence numbers and lightweight message codes.
- Validators keep the global state, i.e., the facts that matter later, such as which service is bound to which device and which access policies apply.

Most data stays off the ledger. The validators see hashes and policies, and the readings themselves travel on short local paths. This keeps the ledger small and lets the network scale with local bandwidth instead of with global transactions per second.

Devices discover partners through *intents*. An intent is a typed description of what an application offers or needs, for example a sensor service with one call to fetch a reading, one stream of readings, and one alert event. A device broadcasts its intent, matching services answer, and the two sides then open a direct stream or make simple calls. Existing software in C#, Python, or Java connects over plain HTTP, TCP, or UDP. For this reason, no oracle (the usual bridge service that brings outside data onto a chain) is needed.

## Security without a currency

In a Sybil attack, one party creates many fake identities to gain influence, and many blockchains defend against it by making participation cost money. Versatile Network uses resources instead. Accounts have progressive usage quotas, and routers must store and validate data for one another. Together, these duties make mass account abuse costly without any token fees. Critical metadata is encrypted with validator keys and stored in several places, and validators synchronize adaptively, exchanging only the state that matters.

We compare the design with Ethereum, Solana, and IPFS. Versatile Network has no fee per interaction, integrates with outside systems natively, and supports microcontrollers natively. Data moves as peer-to-peer streams and not as broadcast transactions.

A few notes on where this fits:

- The comparison with Ethereum, Solana, and IPFS looks at the properties of each design, namely fees, integration, and device support. I expect many interesting questions to come up once such a network runs with real devices at scale.
- Some of our earlier work fits naturally on this kind of network. [Variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) splits inference across IoT devices, and [gossip learning on microcontrollers](/ml_systems/Gossip-Learning-on-Microcontrollers) trains a shared model without a server. Both need devices that can discover each other and share resources fairly.
- Our [digital twin for decentralized AI](/ml_systems/Digital-Twins-for-Decentralized-AI-on-Microcontrollers) offers a way to try such setups before they run on real boards.
