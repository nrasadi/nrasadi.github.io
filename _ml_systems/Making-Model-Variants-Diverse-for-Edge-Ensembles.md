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

Consider a production line with ten identical camera boards, all from one vendor and one batch. We would like them to classify images together, the way [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices) (VP) does in a home full of different devices. In VP, a device runs its own small variant of a model, and a master averages their answers. The trouble is that our earlier variants differed mainly in size. On ten equal boards, the natural choice is ten copies of one small variant, and copies tend to repeat one another's errors. Averaging their answers then adds little.

This leaves two open problems. We need a systematic way to produce good variants, instead of trial and error. We also need variants of one size that differ enough for their ensemble to beat each of them alone. In [our paper](/publication/variant-generation-diversity) at the IEEE Globecom 2025 workshop on AI and ML for edge and fog networks (A4E), written with Sagnik Dutta and Wolfgang Kellerer, we address both with a method we call Variant-Improved Parallelism (VIP).

## A teacher, slices, and distillation

We start from a strong teacher model, ResNet50 adapted to the target dataset with transfer learning. We then slice the teacher at chosen points to get smaller backbones. Where to cut turns out to matter. Cutting right after a convolution leaves raw, unnormalized features, and the students train poorly. Cutting after batch normalization is better. Cutting after the ReLU activation works best, so we use those points. This gives seven backbone sizes, from about 0.4 MB to 90 MB depending on the dataset.

The students then learn with knowledge distillation. Their loss mixes the usual cross-entropy on true labels with a term that pulls a student's output toward the teacher's soft predictions. In our tests, distillation helps the smallest students the most and brings them closer to the larger ones.

## Same size, different habits

To make students of one size disagree in useful ways, we change the data they see.

- With filters, each variant gets its own mix of geometric changes (flips, 90-degree rotations) and color changes (contrast, hue).
- With crops, variants see images cropped by 6%, 12%, 15%, or 20%, so they attend to different scales.
- With class imbalance, we split the classes into ten groups. A variant sees all images of its own group and 70% of the rest, so it becomes slightly expert in its group while still knowing every class.

The ensemble simply averages the outputs of whichever variants answer. This keeps the fault tolerance of VP, since any subset of devices can still produce a prediction.

## Results on CIFAR and ImageNet

We trained on two A100 GPUs with ResNet50 on CIFAR10, CIFAR100, and ImageNet-1K. On every dataset, the ensemble of same-size variants beats the single baseline variant by 2 to 5%. With crops on CIFAR10, for example, the baseline variant reaches 85.0%, the ensemble 90.9%, and the full teacher 95.4%. A device in that ensemble runs a model about six times smaller than the teacher. None of the three strategies wins everywhere, so the choice can follow what is convenient for a given deployment.

Distillation matters even more for the ensemble. An ensemble of ten same-size variants trained without it reaches 80.2% on CIFAR10. With distillation, the ensemble reaches 90%, close to 10 points higher.

A gap to the teacher remains, and it points to next steps. Diversity in VIP comes from the data. In a setting like our [edge and cloud measurements](/ml_systems/Edge-or-Cloud-for-Computer-Vision-Cost-and-Latency), the variants could also differ in where they run and what they cost. The idea of independent models that give full answers on their own goes back further, to the [phone and cloud pair that read glucometers](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud).
