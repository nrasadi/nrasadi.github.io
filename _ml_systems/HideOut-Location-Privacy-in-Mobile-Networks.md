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

Your phone talks to the base station many times per second. Part of this talk is a report on the radio channel, called channel state information (CSI). The base station needs it to aim its signal at you. The same report, however, carries the fingerprint of every wall and corner the signal bounced off on its way. A neural network trained on these reports can place a phone within one or two meters, and the reports travel in plain text on a public schedule.

[Our paper at ACM CCS AISec 2026](/publication/hideout), with Michele Guardiani as co-first author, gives the phone a way to protect itself. Our earlier posts looked at what a system's behavior leaks, for example [which autoscaler runs behind a service](/ml_systems/Which-Autoscaler-Is-Running-Fingerprinting-Kubernetes-Controllers). This time the leak concerns people, and we take the side of the user.

## Privacy that does not cost the connection

The easy answer is to add noise to the report or to withhold it. Both hurt the user. The base station computes its beamforming weights from the reported CSI, so a wrong report points the beam in a wrong direction and lowers the downlink rate. Location privacy methods from the database world, for instance differential privacy on coordinates, act only after the location is known. They do not help when the network infers location straight from the radio report.

We wanted a report that misleads the localization model and still serves the beamformer. We measure the second goal with spectral efficiency (SE), the data rate per unit of bandwidth.

## A cone of safe directions

We assume maximum ratio transmission, a common beamformer that points the beam along the reported channel vector. Under this assumption, we show that a user-chosen SE budget, say a 1% loss, turns into a simple geometric rule. The reported channel must stay within a fixed angle of the true one. All acceptable reports lie inside a cone around the real channel.

HideOut uses this rule in an iterative attack on the localizer. Each step moves the report in the direction that increases the localization error, projects it back into the cone, and restores its original power so that the report stays statistically plausible. Rate safety thus holds by construction and does not depend on a tuned penalty term.

In practice the phone does not know the network's model. In this black-box case, it trains its own surrogate localizer through a Bayesian search over 50 CNN designs, from about 2.5K to 17M parameters, and computes the perturbation from that surrogate.

## Results from a ray-traced campus

We used the open MOCSID dataset, generated with NVIDIA Sionna ray tracing over a campus in Lyon. A base station with 16 antennas serves pedestrians on 256 subcarriers, and we study the area within 100 m of one station. As targets we trained four localizers, three CNNs and an RNN.

Without protection, the models locate a phone within about 1 to 2 m. With HideOut, the error grows to 72 to 85 m across models, and the SE loss stays within 1%. Under black-box conditions, the KUL-CNN model errs by 74 m on average at a 1% budget. For 90% of positions, the error stays at about 40 m or more with budgets between 1% and 5%. A generic attack, the iterative fast gradient sign method (BI-FGSM), needs close to a 19% SE drop to reach the protection HideOut gives at 1%.

The RNN target is the most telling case, because the surrogate search contains only CNNs. HideOut still pushes its error to 84.96 m at a 1% budget, while BI-FGSM reaches 2.91 m.

Like [Simurgh](/ml_systems/Simurgh-Adversarial-Benchmarking-for-Microservices), HideOut searches for inputs that make a system misbehave. The difference is the goal. Here the search is a shield for the person carrying the phone, and the network keeps delivering the data the user asked for.
