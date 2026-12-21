---
title: "Learning the Behavior of a Kubernetes Load Balancer from Data"
description: "We learn the NGINX load balancer in Kubernetes from data. Predicting its pod choice fails, while learning its per-pod EWMA scores works (NetSoft 2023)."
date: 2023-05-23
categories:
  - Paper
tags: [Digital Twin, Kubernetes, Load Balancing, Machine Learning, Network Functions]
paper_slug: digital-network-twins-nf-behaviors
photo:
  link: /statics/photos/posts/digital-network-twins-nf-behaviors.svg
  alt: "A cartoon robot student watches a load balancer hand requests to pods and writes down the pod scores instead of guessing the dice roll"
visible: true
---

A digital twin of a cluster is only as good as the models of the components on the request path. In [KAPETÁNIOS](/ml_systems/Kapetanios-Kubernetes-Digital-Twin), our twin learned how requests turn into CPU load and simulated the cluster to tune the Kubernetes autoscaler. The other components in that simulation were written by hand, and writing such models takes detailed knowledge of their code and of their internal feedback loops. A load balancer is a good example. It reacts to the response times of the pods, and these response times depend on its own earlier decisions. For a twin, the model has to be simple enough to run fast and still accurate enough to be trusted.

[Towards Digital Network Twins: Can We Machine Learn Network Function Behaviors?](/publication/digital-network-twins-nf-behaviors), IEEE NetSoft 2023
{: .download}

We call such a component a network function (NF), that is, a piece of software that processes traffic inside the cluster. This paper, led by Răzvan-Mihai Ursu, asks: _can we learn the real behavior of an NF, as it is deployed, directly from measurements, so that nobody has to write its model by hand?_
{: .info}

## Setup and two approaches

As our NF we picked the NGINX Ingress Controller in a Kubernetes cluster, with JMeter sending HTTP traffic towards a group of pods. The controller keeps a score for every pod, an exponentially weighted moving average (EWMA) of recent response times, and it adds a random shuffle step when it selects a pod.

We tried two approaches:

1. **Black box.** The model sees the incoming and outgoing traffic and tries to predict which pod receives a request.
2. **Gray box.** The model does not predict the final choice. It learns the EWMA score of each pod, and the known selection logic of the controller turns these scores into a decision.

## Results

The black-box approach did not work, and in hindsight the reason is simple. Because of the random shuffle, the final choice cannot be predicted from traffic data. Several classifiers, from random forests to a multilayer perceptron, stayed close to the random baseline on the original controller.

The gray-box approach went much better. Over a long sequence of test requests, the predicted EWMA scores follow the measured ones closely. To judge the model by what a twin actually needs, we defined two new metrics. Rank accuracy is the share of requests for which the model puts a pod at the same rank as the real controller. A random ranking gets about 14.28% of these right, and our deep neural network reaches 44.3% on the test data. The second metric is the expected probability of choosing the wrong pod for a request, where the model reaches 17% compared with 50% for random guessing.

## Some points worth noting

- A twin does not have to replay every request exactly as it happened. What it has to get right is how the load spreads over the pods, so that its latency and CPU predictions stay close to reality. The two metrics above are meant for this purpose.
- The rule we take from this work is to learn the internal state of an NF (here, the scores) and keep the parts of its logic that are known and cheap to run. Learning the final decision of a component that rolls dice is a much harder task, and more data does not fix it.
- The same idea applies to the next component on our list, the autoscaler, whose decisions also depend on a state that builds up over time.
