---
title: "How Much Detail Does a Microservice Performance Model Need?"
description: "Per-service and whole-application learned models predict latency and pod counts of chained Kubernetes microservices with similar accuracy (NoF 2026)."
date: 2026-10-20
categories:
  - Paper
tags: [Performance Modeling, Microservices, Kubernetes, Time Series Forecasting, 5G Core]
paper_slug: microservice-abstraction-tradeoffs
photo:
  link: /statics/photos/posts/microservice-abstraction-tradeoffs.svg
  alt: "A cartoon chain of small service robots passing requests along, each with its own forecaster, next to one big robot that watches the whole chain"
visible: true
---

A click in an online shop rarely stays in one place. The frontend asks a recommendation service for suggestions, and the recommendation service asks the product catalog for details. Mobile network control planes, such as the 5G core and the O-RAN RAN Intelligent Controller, also consist of containerized services that call one another, and Kubernetes scales each service with its own autoscaler. Operators want to know how latency and cost respond to a new setting before they apply it.

In [our NetSoft 2025 post](/ml_systems/Centralized-or-Decentralized-Digital-Twins-for-Kubernetes) we found that, for a cluster with a single application service, a single learned model beat a twin built from learned components in both accuracy and speed. Chains of services could change this picture. Răzvan-Mihai Ursu led our follow-up study of this case, [published at NoF 2026](/publication/microservice-abstraction-tradeoffs). It received the Best Paper Award at the conference in Rome.

## Joint Model and Global Model

We compare two ways to model a multi-tier application, that is, an application whose services form a chain of calls.

The Joint Model gives each service its own forecasting model, a Service Model. It predicts the mean request completion time (RCT) of its service, its number of pods, and the request rate it sends on to the services it calls. At each time step, these predicted outgoing rates become the incoming rates of the called services, and the predicted completion times flow back to the callers.

The Global Model is one larger model for the whole application. It predicts the mean RCT at the frontend, the delay that users feel, and the pod count of every service. During training it also sees the traffic between services.

Both models are autoregressive, so they feed their predictions back as inputs and can run for hours without fresh measurements. We tried two forecasting backends, an LSTM and the multivariate version of Lag-Llama from our earlier twin. Both work with metrics per service and need no distributed tracing, a feature that often requires changes to application code.

## Two applications on a real cluster

Our cluster has five nodes with 40 CPU cores in total, the Istio service mesh, and the default CPU-based autoscaler with a 50% target. We modeled two well-known demo applications, BookInfo with four services and Online Boutique, a small shop with ten. Traffic comes from a public trace of a serverless platform, scaled up three times and replayed for three days. The models then predict a 7-hour test period in steps of 5 seconds. Compared with 1-second data, this step removes much of the short-term noise.

## Similar accuracy, different weak spots

On their own, the Service Models predict well, with RCT errors mostly below 10% for BookInfo and below 20% for Online Boutique.

End to end, the Joint Model and the Global Model reach similar accuracy. Their RCT errors stay below 4.3 ms for BookInfo and below 21.7 ms for Online Boutique, and the choice between LSTM and Lag-Llama makes little difference.

The Joint Model has one clear weakness. Errors in the predicted traffic between services travel down the chain. In Online Boutique, the frontend predicts its traffic to the recommendation service with an error of about 4%. Further down, the traffic to the catalog is off by 35.5%, against 3.9% for the same Service Model running alone, and the catalog's predicted pod count drifts by more than three pods. Stateful services form a second weak spot for both models. The ratings service of BookInfo keeps a MySQL database in its pod, the cart service of Online Boutique relies on Redis, and these two show the largest relative errors.

Both are fast. With Lag-Llama, the Joint Model needs about 7 minutes to forecast 7 hours of cluster behavior, a speedup of 60 over real time. The Global Model finishes in under 10 minutes.

## Picking the level of detail

With similar accuracy, the choice comes down to maintenance. The Joint Model follows how microservices are built and deployed, so an update to one service means retraining one Service Model, while the Global Model must be retrained as a whole. We therefore prefer the Joint Model, as long as the traffic between services is predicted well. Most network functions of the 5G core are stateless and fit this approach, and the stateful ones need more work.

We also see fast models of this kind as a safe place to train and test learned autoscalers, whose difficulties we covered in [our post on RL autoscalers](/ml_systems/Why-RL-Autoscalers-Are-Hard-to-Get-Right).
