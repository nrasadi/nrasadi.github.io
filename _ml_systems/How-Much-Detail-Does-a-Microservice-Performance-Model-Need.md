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

Most applications on Kubernetes are not a single service. A click in an online shop goes to the frontend, the frontend asks a recommendation service, and that service asks the product catalog. Mobile network control planes, such as the 5G core and the O-RAN RAN Intelligent Controller, are also chains of containerized services, and Kubernetes scales each service with its own autoscaler. Operators want to see how latency and cost respond to a new setting before applying it.

In [our NetSoft 2025 post](/ml_systems/Centralized-or-Decentralized-Digital-Twins-for-Kubernetes), one learned model beat a twin of learned components in accuracy and speed, for a cluster with a single application service. Chains of services could change this picture, and Răzvan-Mihai Ursu led our follow-up study of that case. The paper received the Best Paper Award at NoF 2026 in Rome.

[On Abstraction Trade-Offs in Data-Driven Performance Modeling of Multi-Tier Microservices](/publication/microservice-abstraction-tradeoffs), NoF 2026
{: .download}

The question we ask is: _for a multi-tier application (services that form a chain of calls), should we learn one model per service and connect them, or one model of the whole application?_
{: .info}

## Two models

The **Joint Model** gives each service its own forecasting model (a Service Model) that predicts the mean request completion time (RCT) of its service, its number of pods, and the request rate it sends on to the services it calls. At each time step, predicted outgoing rates become the incoming rates of the called services, and predicted completion times flow back to the callers.

The **Global Model** is one larger model for the whole application. It predicts the mean RCT at the frontend (the delay that users feel) and the pod count of every service. During training it also sees the traffic between services.

Both models are autoregressive and can run for hours without fresh measurements. We tried two forecasting backends, an LSTM and the multivariate version of Lag-Llama from our earlier twin. Both use metrics per service and need no distributed tracing, which often requires changes to application code.

Our cluster has five nodes with 40 CPU cores in total, the Istio service mesh, and the default CPU-based autoscaler with a 50% target. We modeled two common demo applications, BookInfo with four services and Online Boutique with ten. Traffic comes from a public trace of a serverless platform, scaled up three times and replayed for three days. The models then predict a 7-hour test period in steps of 5 seconds, coarse enough to remove much of the short-term noise of 1-second data.

## Results

On their own, the Service Models predict well, with RCT errors mostly below 10% for BookInfo and below 20% for Online Boutique. End to end, the Joint Model and the Global Model reach similar accuracy. Their RCT errors stay below 4.3 ms for BookInfo and below 21.7 ms for Online Boutique, and the choice between LSTM and Lag-Llama makes little difference.

The Joint Model has one clear weakness. Errors in the predicted traffic between services travel down the chain. In Online Boutique, the frontend predicts its traffic to the recommendation service with an error of about 4%. Further down, the traffic to the catalog is off by 35.5% (against 3.9% for the same Service Model running alone), and the predicted pod count of the catalog drifts by more than three pods. Stateful services are a weak spot for both models. The largest relative errors appear in the ratings service of BookInfo, with a MySQL database in its pod, and the Redis-backed cart service of Online Boutique.

Both are fast. With Lag-Llama, the Joint Model forecasts 7 hours of cluster behavior in about 7 minutes, a speedup of 60 over real time, and the Global Model needs under 10 minutes.

## Which one to pick

With similar accuracy, the choice comes down to maintenance. The Joint Model follows how microservices are built and deployed, so an update to one service means retraining one Service Model, while the Global Model has to be retrained as a whole. In my view the Joint Model is the better default, as long as the traffic between services is predicted well. Most network functions of the 5G core are stateless and fit this approach, and the stateful ones need more work.

I also see fast models of this kind as a safe place to train and test learned autoscalers, whose difficulties we covered in [our post on RL autoscalers](/ml_systems/Why-RL-Autoscalers-Are-Hard-to-Get-Right).
