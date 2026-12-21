---
title: "Edge or Cloud for Computer Vision: Latency and Cost Measured on AWS"
description: "We deployed one vision model in four ways on AWS and Vodafone 5G edge zones in Germany. Edge servers cut latency by about 40%, at a higher price."
date: 2026-02-17
categories:
  - Paper
tags: [Edge Computing, Cloud Computing, Split Computing, Early Exit, Serverless]
paper_slug: edge-cloud-computer-vision-cost
photo:
  link: /statics/photos/posts/edge-cloud-computer-vision-cost.svg
  alt: "A smiling car with a small camera on the dashboard sends data along a short green path to an edge server next to a 5G tower, and along a long grey path to a server in a cloud. The edge server has a taller stack of coins."
visible: true
---

A car camera watches the driver and estimates age and gender, for example to adapt safety or entertainment features. The model is too heavy for the car's own computer, so the frames go to a server. The engineer who builds this service has many choices. The server can be a virtual machine in a cloud region or a serverless function. It can also sit at the edge of the mobile network, a few hops from the car. The model can even be split between the edge and the cloud. Each choice changes latency, accuracy, and the monthly bill, and the public numbers that would guide the decision are thin.

In [our paper](/publication/edge-cloud-computer-vision-cost) at the ACM CoNEXT workshop on edge-cloud collaborative AI (ECCAI 2025), led by Hongyu Guo with Giovanni Bartolomeo, Patrick Laufer, Jörg Ott, and Wolfgang Kellerer, we measured these choices on real infrastructure in Germany.

## One model, four deployments

Our workload is a VGG-style convolutional network that predicts gender and an age group from a face image. We deployed it on Amazon Web Services (AWS) with four strategies, and the hybrid one comes in two forms.

- An EC2 virtual machine in the Frankfurt Availability Zone, the regular cloud.
- An AWS Lambda function in Frankfurt as well, the serverless option.
- An EC2 machine in a Wavelength Zone in Munich. Wavelength places AWS servers inside the Vodafone 5G network.
- A hybrid with split computing. The first part of the model runs at the edge, and the cloud finishes the job with the intermediate features.
- A second hybrid that adds early exiting. Two small classifiers at the edge answer the easy images, and the rest continue to the cloud.

All EC2 machines use one instance type (t3.medium). A laptop on Vodafone 5G sent 100 requests per experiment, and we recorded timestamps at each step to separate compute time from network time.

Split computing and early exit were also on our list years ago, when we compared service designs for [reading glucometers with a phone](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud). This time we tested them on a commercial 5G edge.

## Latency

The edge machine in Munich is clearly the fastest, with a median of 252 ms from request to response. The cloud EC2 machine needs 435 ms, and Lambda 450 ms. On average, the edge deployment has about 40% lower end-to-end latency than the cloud.

Lambda computes a little faster than the cloud EC2 machine but loses that gain in the network, because invoking the function and returning its result adds delay. A cold start, when the function must first be loaded, took around 30 seconds in our tests, so we left those requests out of the latency analysis.

The two hybrids fall between edge and cloud. Split computing reaches a median of 431 ms. Early exiting does better, at 373 ms, because about a fifth of the images leave at the first exit and roughly a third at the second, while the remaining 44% go on to the cloud. Gender accuracy stays at 85% with early exits, and age accuracy drops a bit, from 61% to 57%. Most early-exit errors involve people over 60, and images of children often travel all the way to the cloud.

## Cost

Lower latency at the edge comes with a higher price. One t3.medium machine costs $0.060 per hour in the Wavelength Zone and $0.048 in Frankfurt. Lambda charges per request and per unit of compute time, so it is the cheapest option for sporadic traffic. Its monthly cost grows linearly with the number of requests, and beyond a break-even point the always-on EC2 machines become cheaper. Hybrid setups pay for two machines, and the slower of the two limits how many requests they can serve.

## Choosing

Our measurements point to a simple rule of thumb. Real-time services such as in-car safety belong at the edge, if the budget allows. Services that tolerate half a second can stay in a cloud region at lower cost. Lambda suits light or bursty traffic. Early exiting is a good middle ground when some accuracy on hard cases can be traded for speed.

These trade-offs also shape how models are split and shipped across machines. In [2DFS](/ml_systems/2DFS-On-Demand-Container-Partitioning-for-ML), we split container images so that each machine pulls the part of a model it runs. Earlier, [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) spread whole small models over nearby devices.
