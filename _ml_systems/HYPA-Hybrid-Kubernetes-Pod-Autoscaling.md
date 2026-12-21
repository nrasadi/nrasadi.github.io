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

Traffic to a website has habits. A food delivery service sees a peak at lunch and another at dinner, and both come back every day. A forecast can learn such habits and start new pods before the rush begins. Habits change, though. A football tournament, a holiday season, or a lockdown can move the whole curve up or down for weeks, and a forecast trained on last month then starts and stops pods at the wrong times.

[Our paper at IEEE NFV-SDN 2023](/publication/hypa), led by Kaan Aykurt, presents HYPA, a horizontal pod autoscaler for Kubernetes built for this situation.

## Reacting, predicting, and the gap between them

Autoscalers come in two basic types. A reactive autoscaler, like the default Kubernetes HPA, waits until CPU utilization crosses a target and then adds pods. New pods take time to start, so it often reacts late, and operators keep spare capacity to cover the delay. A proactive autoscaler forecasts demand and scales ahead of time, and it can never be better than its forecast. Earlier hybrid designs fall back to reactive scaling when the forecast is poor. They keep the same trained forecast, however, and a shift that lasts for weeks leaves them in fallback mode for a long time.

Real traces show such shifts. In the request log of the BibSonomy bookmarking service, the mean request rate moved to a new level for about 1.5 months in 2019 and then returned. A fixed forecast is wrong for that whole period.

## Three modes and a forecast that renews itself

HYPA runs a proactive and a reactive component side by side and takes the larger of their two pod counts. This rule avoids removing pods too early. The forecast is light. It adds a fixed offset to a seasonal lookup table with one value per minute of the week, 10080 values in total, and it also stores a standard deviation that serves as a confidence band.

HYPA switches between three modes.

In normal mode the forecast leads. The proactive component runs every 60 s, and the reactive one checks platform metrics every 180 s. Request counts from a few load balancers are cheaper to collect than metrics from many nodes, so the forecast does most of the work.

When the observed arrivals leave the confidence band, HYPA enters burst mode. The reactive component now runs every 15 s and handles scaling until the burst ends.

If the arrivals stay outside the band for more than 3 of the last 6 hours, HYPA concludes that the demand pattern itself has changed. In this panic mode it keeps the fast reactive behavior, collects 24 hours of fresh arrival data, fits a new forecast, and goes back to normal mode.

## Evaluation on real traces

We evaluated HYPA in the discrete event simulator from our [KAPETÁNIOS work](/ml_systems/Kapetanios-Kubernetes-Digital-Twin). It combines data-driven models with white-box re-implementations of Kubernetes components, close in spirit to the gray-box models of [our study on load balancers](/ml_systems/Can-We-Machine-Learn-Network-Function-Behavior). The simulated cluster has one node with 64 CPU cores, and a pod uses one core. We replayed four periods of the BibSonomy trace, 48 to 120 hours long, and a request takes 500 ms to process. We measured the 99th percentile of the request completion time (RCT) and the total pod seconds, a proxy for cost, and compared HYPA with a purely reactive and a purely proactive autoscaler at several utilization targets.

After persistent bursts, HYPA enters panic mode, and once the data collection ends, its new forecast follows the shifted demand. Across the four periods, HYPA performs as well as or better than both baselines. In the first period, the purely proactive scaler is the weakest. The reactive scaler can reach the same 99th percentile RCT as HYPA, around 30 s, but it needs a lower utilization target for this and then uses roughly 10% more pod seconds. The third period shows the largest gains for HYPA. In the two remaining periods, HYPA stays close to the reactive scaler and settles on a different balance between latency and cost.

## Why forecasts need a refresh

A forecast is a model of user behavior, and user behavior changes. HYPA treats retraining as one step of its control loop, triggered by evidence from its own prediction errors. For our work on digital twins, this matters beyond autoscaling. Any learned model inside a twin, from an application profile to a load balancer, faces the same drift and needs the same kind of check.
