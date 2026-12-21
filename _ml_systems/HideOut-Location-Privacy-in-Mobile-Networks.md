---
title: "HideOut: Hiding a Phone's Location from Neural CSI Localization"
description: "HideOut perturbs a phone's CSI reports so neural localizers err by 72 to 85 m instead of 1 to 2 m, while downlink spectral efficiency drops by at most 1%."
date: 2026-11-24
categories:
  - Paper
tags: [Location Privacy, Cellular Networks, Adversarial Machine Learning, Channel State Information]
paper_slug: hideout
photo:
  link: /statics/photos/posts/hideout.svg
  alt: "A cartoon phone in a pink hooded cloak keeps full signal from a cell tower, while a robot with binoculars beside the tower points at a map pin far away from it"
visible: true
---

In cellular networks, the phone regularly reports the state of its radio channel to the base station. This report, the channel state information (CSI), is what the base station uses to steer its beam towards the user, and it is sent in plain text on a public schedule. The same report also carries the multipath signature of the environment, that is, how the signal bounced off walls and corners on its way. Neural networks trained on CSI can therefore locate a phone within one or two meters, and the user has no say in it.

[HideOut: User Protection Against Localization with Throughput Guarantees in Mobile Networks](/publication/hideout), ACM CCS AISec 2026
{: .download}

This paper, with Michele Guardiani as co-first author, asks: _can the phone change its CSI reports so that neural localizers fail, without losing its own data rate?_
{: .info}

Our earlier posts looked at what a system's behavior leaks, for example [which autoscaler runs behind a service](/ml_systems/Which-Autoscaler-Is-Running-Fingerprinting-Kubernetes-Controllers). Here the leak concerns people, and we take the side of the user.

The obvious options, adding noise to the report or withholding it, both hurt the user. The base station computes its beamforming weights from the reported CSI, so a wrong report points the beam in a wrong direction and lowers the downlink rate. Location privacy methods from the database world, such as differential privacy on coordinates, do not help either, because they act after the location is known, and here the network infers the location directly from the radio report. We measure the cost to the user with spectral efficiency (SE), the data rate per unit of bandwidth.

## How it works

We assume maximum ratio transmission, a common beamformer that points the beam along the reported channel vector. Under this assumption, we show that a user-chosen SE budget (say, a 1% loss) turns into a simple geometric rule. The reported channel must stay within a fixed angle of the true one, so all acceptable reports lie inside a cone around the real channel.

HideOut builds an iterative attack on the localizer around this cone. Each step moves the report in the direction that increases the localization error, projects it back into the cone, and restores its original power, so that the report still looks statistically plausible. As a result, rate safety holds by construction and does not depend on a tuned penalty term.

In practice, the phone does not know the network's model. For this black-box case, it trains its own surrogate localizer through a Bayesian search over 50 CNN designs, from about 2.5K to 17M parameters, and computes the perturbation on that surrogate.

## Results

We used the open MOCSID dataset, generated with NVIDIA Sionna ray tracing over a campus in Lyon. A base station with 16 antennas serves pedestrians on 256 subcarriers, and we focus on the area within 100 m of one station. As targets, we trained four localizers, three CNNs and an RNN.

Without protection, the models locate a phone within about 1 to 2 m. With HideOut, the error grows to 72 to 85 m across models, and the SE loss stays within 1%. In the black-box setting, the KUL-CNN model errs by 74 m on average at a 1% budget, and for 90% of positions the error stays at about 40 m or more with budgets between 1% and 5%. For comparison, the basic iterative fast gradient sign method (BI-FGSM), a generic attack, needs close to a 19% SE drop to give the protection that HideOut gives at 1%.

Some points worth noting:

- The RNN case is the one I like most. The surrogate search contains only CNNs, yet HideOut pushes the RNN's error to 84.96 m at a 1% budget, while BI-FGSM reaches 2.91 m.
- Like [Simurgh](/ml_systems/Simurgh-Adversarial-Benchmarking-for-Microservices), HideOut searches for inputs that make a system misbehave. The goal is different, though. Here the search protects the person carrying the phone, and the network keeps delivering the data the user asked for.
