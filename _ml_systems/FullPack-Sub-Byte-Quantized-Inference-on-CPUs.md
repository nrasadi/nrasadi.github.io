---
title: "FullPack: Faster 4-, 2-, and 1-Bit Inference on Ordinary CPUs"
description: "FullPack packs sub-byte weights into ARM vector registers with no wasted bits, for up to 6.7x faster matrix-vector products and 1.56-2.11x on DeepSpeech."
date: 2024-03-19
categories:
  - Paper
tags: [Quantization, Efficient Deep Learning, SIMD, Edge Computing]
paper_slug: fullpack
photo:
  link: /statics/photos/posts/fullpack.svg
  alt: "Two long trays of small colored blocks. The upper tray has empty dashed gaps between blocks and a worried face, the lower tray is full and smiles. A happy CPU chip receives the full tray."
visible: true
---

Take Mozilla DeepSpeech, a speech recognition model, and run it on the ARM CPU of a phone or a single-board computer. More than 70% of the time goes into one LSTM layer. That layer is a long series of matrix-vector products, where a weight matrix multiplies a single input vector. This operation (GEMV) is limited by memory traffic. The CPU waits for weights to arrive more than it computes with them.

Quantization is the usual cure. With 8-bit weights instead of 32-bit floats, four times less data moves. Studies have shown that many models keep nearly all of their accuracy with even fewer bits, at 4 or 2 bits per value. The trouble is that CPU vector units, such as ARM NEON, work on whole bytes. They have no instruction for a 4-bit or a 2-bit number.

## Where the bits go

Earlier methods solve this by packing several narrow values into a wider integer. ULPPACK, a recent method of this kind, leaves empty spacer bits between the values. The spacers absorb the carry when products are summed, so neighbors do not overflow into each other. These spacer bits still travel through memory and still occupy the vector register. Part of every load is padding.

In [our paper](/publication/fullpack) in IEEE Computer Architecture Letters, led by Hossein Katebi with Maziar Goudarzi, we remove the spacers. FullPack stores sub-byte values with no empty bits, in memory and in the register.

## Packing for the vector unit

The trick is in the order of the values. A naive layout puts neighboring values of a row into the same byte, and then the CPU spends many shifts to pull them apart. We instead choose which values share a byte so that the vector unit can separate them with a few operations on all 16 bytes at once.

For 4-bit weights, we pack two values 16 positions apart into each byte, and we place 16 such bytes side by side. One 16-byte load then brings in 32 weights. A left shift followed by an arithmetic right shift extracts the first 16 values with their signs, and a single arithmetic right shift extracts the other 16. Similar layouts hold eight 1-bit or four 2-bit values per byte. We wrote GEMV kernels in ARMv8 NEON assembly for nine combinations of weight and activation bit widths, and we added them to TensorFlow Lite (TFLite).

Unpacking costs a few extra instructions. We accept that cost because memory access dominates the run time of these layers, so the saved bandwidth is worth more than the added work.

## Speedups on layers and on DeepSpeech

We ran the kernels on the gem5 cycle-accurate simulator to see every cycle and cache access, and we compared them with the production libraries in TFLite (Ruy, XNNPack, GEMMLOWP, and others) and with ULPPACK. Ruy with 8-bit weights and activations, the default in TFLite, served as the baseline.

On single layers, FullPack runs up to 6.7 times faster than the baseline, and 2.75 times on average. The gain is larger for mid-sized and large layers than for small ones. On the full DeepSpeech model, the end-to-end speedup is 1.56 to 2.11 times, depending on the bit width.

These gains need no new hardware and no new instructions. Any ARM CPU with NEON can use them. This matters for the devices we target in [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices), where every device runs a compact model and CPU speed decides the response time. The same pressure on memory appears on microcontrollers, as in our work on [gossip learning](/ml_systems/Gossip-Learning-on-Microcontrollers), and on the phone that ran half of our [glucometer ensemble](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud).

A longer [preprint version](/publication/fullpack-arxiv) covers more layer sizes, cache configurations, and measurements on a Raspberry Pi 4. The kernels are available in a [fork of TensorFlow](https://github.com/shkatebi97/tensorflow).
