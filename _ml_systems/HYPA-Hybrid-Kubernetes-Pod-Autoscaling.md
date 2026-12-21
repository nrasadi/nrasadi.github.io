---
title: "HYPA: A Hybrid Kubernetes Autoscaler That Updates Its Own Forecast"
description: "HYPA mixes forecast-based and reactive pod autoscaling in Kubernetes and retrains its forecast after demand shifts, tested on real BibSonomy traces."
date: 2023-12-12
categories:
  - Paper
tags: [Kubernetes, Autoscaling, Time Series Forecasting, Concept Drift]
paper_slug: hypa
photo:
  link: /statics/photos/posts/hypa.svg
  alt: "A cartoon robot with a crystal ball and a calendar adds pods to a cluster while a traffic wave rises higher than its old forecast line"
visible: true
---

Autoscalers come in two basic types. A reactive autoscaler, like the default Kubernetes HPA, waits until CPU utilization crosses a target and then adds pods. New pods take time to start, so it often reacts late, and operators keep spare capacity to cover the delay. A proactive autoscaler forecasts demand and scales ahead of time, and it is never better than its forecast. Hybrid designs try to get the best of both and fall back to reactive scaling when the forecast is poor. However, they keep using the same trained forecast, and a demand shift that lasts for weeks leaves them in fallback mode for a long time.

[HYPA: Hybrid Horizontal Pod Autoscaling with Automated Model Updates](/publication/hypa), IEEE NFV-SDN 2023
{: .download}

Such shifts do happen in real traces. In the request log of the BibSonomy bookmarking service, the mean request rate moved to a new level for about 1.5 months in 2019 and then came back. A fixed forecast is wrong for that whole period.

Kaan Aykurt led this work, built around one question: _can a hybrid autoscaler notice on its own that its forecast no longer fits, and replace it while it keeps the service running?_
{: .info}

## How HYPA works

HYPA runs a proactive and a reactive component side by side and takes the larger of their two pod counts, so it does not remove pods too early. The forecast is light on purpose. It adds a fixed offset to a seasonal lookup table with one value per minute of the week (10080 values in total), and it stores a standard deviation that serves as a confidence band.

HYPA has three modes:

1. **Normal.** The forecast leads. The proactive component runs every 60 s and the reactive one checks platform metrics every 180 s. Request counts from a few load balancers are cheaper to collect than metrics from many nodes, which is why the forecast does most of the work.
2. **Burst.** When the observed arrivals leave the confidence band, the reactive component runs every 15 s and handles scaling until the burst ends.
3. **Panic.** If the arrivals stay outside the band for more than 3 of the last 6 hours, HYPA concludes that the demand pattern itself has changed. It keeps the fast reactive behavior, collects 24 hours of fresh arrival data, fits a new forecast, and goes back to normal mode.

I like the panic mode the most, mainly because it makes retraining a regular step of the control loop, triggered by the autoscaler's own prediction errors.

## Evaluation

We evaluated HYPA in the discrete event simulator from our [KAPETÁNIOS work](/ml_systems/Kapetanios-Kubernetes-Digital-Twin). The simulator combines data-driven models with white-box re-implementations of Kubernetes components, close in spirit to the gray-box models of [our study on load balancers](/ml_systems/Can-We-Machine-Learn-Network-Function-Behavior). The simulated cluster has one node with 64 CPU cores, a pod uses one core, and a request takes 500 ms to process. We replayed four periods of the BibSonomy trace, 48 to 120 hours long, and measured the 99th percentile of the request completion time (RCT) and the total pod seconds as a proxy for cost. As baselines, we used a purely reactive and a purely proactive autoscaler at several utilization targets.

After persistent bursts HYPA enters panic mode, and once data collection ends, its new forecast follows the shifted demand. Across the four periods, HYPA performs as well as or better than both baselines. In the first period the purely proactive scaler is the weakest. The reactive scaler can reach the same 99th percentile RCT as HYPA (around 30 s), but it needs a lower utilization target for this and then uses roughly 10% more pod seconds. The third period shows the largest gains for HYPA. In the two remaining periods, HYPA stays close to the reactive scaler and settles on a different balance between latency and cost.

A forecast is a model of user behavior, and user behavior changes. The same holds for any learned model inside a digital twin, from an application profile to a load balancer, and I expect we will need a similar check there too.
