---
title: "Variant Parallelism: Lightweight Deep Convolutional Models for Distributed Inference on IoT Devices"
slug: "variant-parallelism"
featured: true
seo_title: "Variant Parallelism: Distributed CNN Inference on IoT (IEEE IoTJ 2024)"
teaser:
  src: /statics/photos/papers/variant-parallelism.png
  alt: "Three diagrams. In model parallelism, the layers of one network are split over three compute nodes with many links between them. In class parallelism, two nodes predict different classes. In variant parallelism, n nodes run full small networks and their cat and dog scores are combined."
  caption: "Model, class, and variant parallelism on one input (Figure 1 of the paper)."
topic: "Edge and tiny ML"
doi: "10.1109/JIOT.2023.3285877"
tags: "Edge Computing, Deep Learning, Distributed Systems, Distributed Deep Learning, Efficient Deep Learning, Scalable Deep Learning"
authors: "Navidreza Asadi, Maziar Goudarzi"
type: "j"
place: "IEEE Internet of Things Journal"
date: "2024/01/01"
IF: 10.6
# status: "a"
pdf: "https://arxiv.org/pdf/2210.08376.pdf"
link: "https://ieeexplore.ieee.org/abstract/document/10153399"
project: "https://variantparallelism.github.io"
code: "https://github.com/VariantParallelism/variant-parallelism"
artifact: "https://github.com/VariantParallelism/variant-parallelism/blob/main/ARTIFACT.md"
demo: "https://github.com/VariantParallelism/demo"
bibtex: |
  @article{asadi2024variant,
    title={Variant Parallelism: Lightweight Deep Convolutional Models for Distributed Inference on IoT Devices},
    author={Asadi, Navidreza and Goudarzi, Maziar},
    journal={IEEE Internet of Things Journal},
    volume={11},
    number={1},
    year={2024},
    publisher={IEEE},
    doi={10.1109/JIOT.2023.3285877},
    url={https://ieeexplore.ieee.org/abstract/document/10153399}
  }
summary: "We spread small variants of a CNN over IoT devices. Every variant predicts all classes, so the ensemble is fast and tolerates failed devices."
problem: "Model parallelism sends large intermediate tensors between devices, and class parallelism limits the number of devices to the number of classes. Both lose the answer when a single device fails."
contributions: ["Variant parallelism, a bottom-up method that places a lighter variant of one base model on each device.", "Variants that differ in input size, width, and last layers, trained together.", "Top-k compression of worker outputs and an aggregation step without trainable parameters that accepts any subset of answers."]
results: ["5.8-7.1x fewer parameters, 4.3-31x fewer multiply-accumulates, and 2.5-13.2x lower response time than MobileNetV2 at comparable or higher accuracy.", "A prediction even when n-1 of n devices fail."]
cite_when: "Cite this paper for distributed inference on IoT and edge devices, ensemble-based alternatives to model and class parallelism, or fault-tolerant edge AI."
---
Two major techniques are commonly used to meet real-time inference limitations when distributing models across resource-constrained IoT devices: (1) model parallelism (MP) and (2) class parallelism (CP). In MP, transmitting bulky intermediate data (orders of magnitude larger than input) between devices imposes huge communication overhead. Although CP solves this problem, it has limitations on the number of sub-models. In addition, both solutions are fault intolerant, an issue when deployed on edge devices. We propose variant parallelism (VP), an ensemble-based deep learning distribution method where different variants of a main model are generated and can be deployed on separate machines. We design a family of lighter models around the original model, and train them simultaneously to improve accuracy over single models. Our experimental results on six common mid-sized object recognition datasets demonstrate that our models can have $$5.8-7.1{\times}$$ fewer parameters, $$4.3-31{\times}$$ fewer multiply-accumulations (MACs), and $${2.5-13.2{\times}}$$ less response time on atomic inputs compared to MobileNetV2 while achieving comparable or higher accuracy. Our technique easily generates several variants of the base architecture. Each variant returns only $$2k$$ outputs $$1 \le k \le ({\frac{1}{2}\#classes})$$, representing Top-k classes, instead of tons of floating point values required in MP. Since each variant provides a full-class prediction, our approach maintains higher availability compared with MP and CP in presence of failure.