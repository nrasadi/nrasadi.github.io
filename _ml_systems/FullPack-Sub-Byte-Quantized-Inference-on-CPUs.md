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

Quantization is the usual way to make a neural network cheaper on a CPU. With 8-bit weights instead of 32-bit floats, four times less data moves through memory, and quite a few studies have shown that many models keep nearly all of their accuracy with even fewer bits, at 4 or 2 bits per value. The problem is that CPU vector units such as ARM NEON work on whole bytes, and they have no instruction for a 4-bit or a 2-bit number.

[FullPack: Full Vector Utilization for Sub-Byte Quantized Matrix-Vector Multiplication on General Purpose CPUs](/publication/fullpack), IEEE Computer Architecture Letters 2024
{: .download}

This matters most for layers that are limited by memory. In Mozilla DeepSpeech, a speech recognition model, more than 70% of the run time on an ARM CPU goes into one LSTM layer. That layer is a long series of matrix-vector products (GEMV), where a weight matrix multiplies a single input vector, and the CPU spends more time waiting for weights than computing with them.

Earlier methods pack several narrow values into a wider integer. ULPPACK, a recent method of this kind, leaves empty spacer bits between the values. The spacers absorb the carry when products are summed, so that neighbors do not overflow into each other. These bits, however, still travel through memory and still occupy the vector register, and part of every load is padding.

The question in this letter, led by Hossein Katebi with Maziar Goudarzi, is: _can we store sub-byte values with no empty bits, in memory and in the register, and still unpack them cheaply on an ordinary CPU?_
{: .info}

## How FullPack packs the bits

The trick is in which values share a byte. A naive layout puts neighboring values of a row into the same byte, and the CPU then spends many shifts to pull them apart. We instead choose the layout so that the vector unit can separate the values with a few operations on all 16 bytes at once.

Specifically, for 4-bit weights we pack two values that are 16 positions apart into each byte and place 16 such bytes side by side. One 16-byte load then brings in 32 weights. A left shift followed by an arithmetic right shift extracts the first 16 values with their signs, and a single arithmetic right shift extracts the other 16. Similar layouts hold eight 1-bit or four 2-bit values per byte. We wrote GEMV kernels in ARMv8 NEON assembly for nine combinations of weight and activation bit widths and added them to TensorFlow Lite (TFLite).

Unpacking costs a few extra instructions. We accept that, because memory access dominates the run time of these layers and the saved bandwidth is worth more than the added work.

## Results

We ran the kernels on the gem5 cycle-accurate simulator, which lets us see every cycle and cache access. We compared them with the production libraries in TFLite (Ruy, XNNPack, GEMMLOWP and others) and with ULPPACK, and used Ruy with 8-bit weights and activations, the TFLite default, as the baseline.

On single layers, FullPack runs up to 6.7 times faster than the baseline, and 2.75 times on average. The gain is larger for mid-sized and large layers than for small ones. On the full DeepSpeech model, the end-to-end speedup is 1.56 to 2.11 times, depending on the bit width.

None of this needs new hardware or new instructions, so any ARM CPU with NEON can use it. In my view, this is the most practical part of the work. It fits the devices we target in [variant parallelism](/ml_systems/Variant-Parallelism-Distributed-Inference-on-IoT-Devices), where each device runs a compact model and CPU speed decides the response time. The same pressure on memory appears on microcontrollers, as in our work on [gossip learning](/ml_systems/Gossip-Learning-on-Microcontrollers), and on the phone that ran half of our [glucometer ensemble](/ml_systems/Reading-Glucometers-with-a-Phone-and-the-Cloud).

A longer [preprint version](/publication/fullpack-arxiv) covers more layer sizes, cache configurations and measurements on a Raspberry Pi 4. The kernels are available in a [fork of TensorFlow](https://github.com/shkatebi97/tensorflow).
