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

Ask a cloud engineer which pod will serve the next request, and the usual reply is "it depends". It depends on the load balancing algorithm, on recent response times, on random choices inside the code, and on how many pods the autoscaler has started. A digital twin that predicts cluster performance has to answer this question for millions of requests, and it has to answer quickly.

[Our paper at IEEE NetSoft 2023](/publication/digital-network-twins-nf-behaviors), led by Răzvan-Mihai Ursu, studies whether machine learning can learn such a component from measurements, so that nobody has to write its model by hand.

## Hand-written models reach their limits

In [an earlier post](/ml_systems/Kapetanios-Kubernetes-Digital-Twin) we described KAPETÁNIOS, where a digital twin learns how requests turn into CPU load and runs simulations to tune the Kubernetes autoscaler. Such a simulation needs a model of the components on the request path. Writing these models by hand takes detailed knowledge of their code and of their internal feedback loops. A load balancer shows the difficulty well. It reacts to the response times of the pods, and these response times depend on its own earlier decisions. For a twin, the model has to be simple enough to run fast and accurate enough to trust.

We call this kind of component a network function (NF), a piece of software that processes traffic inside the cluster. Our aim was to learn the real behavior of one NF, as deployed, directly from data.

## Black box and gray box

We chose the NGINX Ingress Controller in a Kubernetes cluster as our NF, with JMeter generating HTTP traffic towards a group of pods. The controller keeps a score for every pod. This score is an exponentially weighted moving average (EWMA) of recent response times, and the controller also includes a random shuffle step when it selects a pod.

We tried two approaches. The black-box approach sees the incoming and outgoing traffic and tries to predict which pod receives a request. The gray-box approach opens the box a little. Its model does not predict the final pod choice. It learns the EWMA score of each pod, and the known selection logic of the controller turns these scores into a decision.

## What the models could learn

The black-box approach did not work, and the reason is clear in hindsight. The random shuffle makes the final choice unpredictable from traffic data. Several classifiers, from random forests to a multilayer perceptron, stayed close to the random baseline on the original controller.

The gray-box approach went much better. Over a long sequence of test requests, the predicted EWMA scores follow the measured ones closely. To judge the model by what a twin needs, we defined two new metrics. Rank accuracy is the share of requests for which the model puts a pod at the same rank as the real controller. A random ranking gets about 14.28% of these right, and our deep neural network reaches 44.3% on the test data. The second metric is the expected probability of choosing the wrong pod for a request. There the model reaches 17%, compared with 50% for random guessing.

## Lessons for building a twin

A twin does not have to replay every request as it happened. It has to reproduce how load spreads over the pods, so that its latency and CPU predictions stay close to reality. Our results point to a simple rule for building such twins. Learn the internal state of a network function, here its scores, and keep the parts of its logic that are known and cheap to run. Trying to learn the final decision of a component that rolls dice is a much harder task, and the data cannot solve it.

The same rule gives a plan for the next components in our twin, such as the autoscaler, whose decisions also depend on an internal state that builds up over time.
