---
title: "VIP: Training Diverse Model Variants for Ensembles on Edge Devices"
description: "VIP builds model variants for identical edge devices with distillation, slicing, and diversity tricks, giving ensembles up to 10% more accuracy."
date: 2026-03-24
categories:
  - Paper
tags: [Ensemble Learning, Knowledge Distillation, Distributed Inference, Edge AI]
paper_slug: variant-generation-diversity
photo:
  link: /statics/photos/posts/variant-generation-diversity.svg
  alt: "A large purple teacher robot with a graduation cap points at four small green student robots of the same size. One wears sunglasses, one tilts, one stands in a crop frame, and one wears a star. Their thoughts join in a cloud with a check mark."
visible: true
---

Our earlier work on [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) (VP) distributes inference over nearby devices by giving each device its own small variant of a model and averaging their answers on a master device. The variants there differed mainly in size, which suits a home full of different devices. Consider instead a production line with ten identical camera boards, all from one vendor and one batch. The natural choice is then ten copies of one small variant, and copies tend to repeat one another's errors, so averaging them adds little. We also generated the variants by hand, with quite a bit of trial and error.

[Variant Generation and Diversity Strategies for Enhanced Variant Parallelism in Edge AI](/publication/variant-generation-diversity), IEEE Globecom A4E 2025
{: .download}

In this workshop paper with Sagnik Dutta and Wolfgang Kellerer, we look at two questions: _how can we generate good variants systematically, and make variants of the same size different enough that their ensemble beats each of them alone?_
{: .info}

We call our answer Variant-Improved Parallelism (VIP). It has two parts, a pipeline that produces the variants and a set of strategies that make same-size variants diverse.

## Generating variants

We start from a strong teacher model, ResNet50 adapted to the target dataset with transfer learning, and slice it at chosen points to get smaller backbones. Where to cut turns out to matter. Cutting right after a convolution leaves raw, unnormalized features and the students train poorly, cutting after batch normalization is better, and cutting after the ReLU activation works best, so we use those points. This gives seven backbone sizes, from about 0.4 MB to 90 MB depending on the dataset.

The students then learn with knowledge distillation. Their loss mixes the usual cross-entropy on true labels with a term that pulls the student's output towards the teacher's soft predictions. In our tests, distillation helps the smallest students the most and brings them closer to the larger ones.

## Making them diverse

To make students of one size disagree in useful ways, we change the data each of them sees.

- With filters, each variant gets its own mix of geometric changes (flips, 90-degree rotations) and color changes (contrast, hue).
- With crops, variants see images cropped by 6%, 12%, 15% or 20%, so they attend to different scales.
- With class imbalance, we split the classes into ten groups. A variant sees all images of its own group and 70% of the rest, so it becomes a bit of an expert in its group while still knowing every class.

The ensemble simply averages the outputs of whichever variants answer. In this way, VIP keeps the fault tolerance of VP, as any subset of devices can still produce a prediction.

## Results

We trained on two A100 GPUs with ResNet50 on CIFAR10, CIFAR100 and ImageNet-1K. On all three datasets, the ensemble of same-size variants beats the single baseline variant by 2 to 5%. With crops on CIFAR10, for example, the baseline variant reaches 85.0%, the ensemble 90.9%, and the full teacher 95.4%, while a device in that ensemble runs a model about six times smaller than the teacher. None of the three strategies wins everywhere, so the choice can follow what is convenient for a given deployment.

Distillation matters even more for the ensemble than for single variants. An ensemble of ten same-size variants trained without it reaches 80.2% on CIFAR10, and with distillation it reaches 90%, close to 10 points higher.

There is still a gap to the teacher. In VIP, diversity comes only from the data, and I expect more from variants that also differ in where they run and what they cost, as in our [edge and cloud measurements](/ml_systems/Edge-or-Cloud-for-Computer-Vision-Cost-and-Latency). The idea of independent models that give full answers on their own goes back further, to the [phone and cloud pair that read glucometers](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud).

VIP shares its [project page](https://variantparallelism.github.io) and [code](https://github.com/VariantParallelism/variant-parallelism) with VP. The [artifact guide](https://github.com/VariantParallelism/variant-parallelism/blob/main/ARTIFACT.md) covers both papers, and in the [live demo](https://github.com/VariantParallelism/demo) you can stop devices and watch how the ensemble copes.
