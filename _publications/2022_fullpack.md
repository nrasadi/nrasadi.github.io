---
title: "FullPack: Full Vector Utilization for Sub-Byte Quantized Inference on General Purpose CPUs"
slug: "fullpack-arxiv"
topic: "Edge and tiny ML"
tags: "Edge Computing, Deep Learning, Efficient Deep Learning, Quantization, Vector Processing"
authors: "Hossein Katebi, Navidreza Asadi, Maziar Goudarzi"
type: "r"
# status: "a"
date: "2022/02"
pdf: "https://arxiv.org/pdf/2211.06982.pdf"
link: "https://ieeexplore.ieee.org/abstract/document/10449368"
bibtex: "
@article{katebi2024fullpack,
    title={FullPack: Full Vector Utilization for Sub-Byte Quantized Vector-Matrix Multiplication on General Purpose CPUs},
    author={Katebi, Hossein and Asadi, Navidreza and Goudarzi, Maziar},
    journal={IEEE Computer Architecture Letters},
    year={2024},
    publisher={IEEE}
  }
"
misc:
    - title: "Full paper version. A shorter version is accepted at IEEE CAL."
summary: "FullPack packs 4-, 2-, and 1-bit values into memory and vector registers with no padding bits, speeding up quantized inference on CPUs."
problem: "CPU SIMD instructions do not support sub-byte data types natively. Current packing methods such as ULPPACK leave empty bits between values, which wastes memory and bandwidth."
contributions: ["Memory layouts and compute kernels for sub-byte GEMV that use every bit in memory and vector registers.", "Integration into TFLite and cycle-accurate evaluation on gem5 against nine production methods, including GEMMLOWP, Ruy, XNNPack, and ULPPACK."]
results: ["0.96-2.1x speedup for small layers and 1.2-6.7x for mid to large layers.", "1.56-2.11x end-to-end speedup on Mozilla DeepSpeech."]
cite_when: "Cite for sub-byte quantized inference on general-purpose CPUs, bit packing for SIMD, and low-bit matrix-vector kernels. The peer-reviewed version is in IEEE Computer Architecture Letters (2024)."
---
Although prior art has demonstrated negligible accuracy drop in sub-byte quantization---where weights and/or activations are represented by less than 8 bits---popular SIMD instructions of CPUs do not natively support these datatypes. While recent methods, such as ULPPACK, are already using sub-byte quantization on general-purpose CPUs with vector units, they leave out several empty bits between the sub-byte values in memory and in vector registers to avoid overflow to the neighbours during the operations. This results in memory footprint and bandwidth-usage inefficiencies and suboptimal performance. In this paper, we present memory layouts for storing, and mechanisms for processing sub-byte (4-, 2-, or 1-bit) models that utilize all the bits in the memory as well as in the vector registers for the actual data. We provide compute kernels for the proposed layout for the GEMV (GEneral Matrix-Vector multiplication) operations between weights and activations of different datatypes (e.g., 8-bit activations and 4-bit weights). For evaluation, we extended the TFLite package and added our methods to it, then ran the models on the cycle-accurate gem5 simulator to compare detailed memory and CPU cycles of each method. We compare against nine other methods that are actively used in production including GEMLOWP, Ruy, XNNPack, and ULPPACK. Furthermore, we explore the effect of different input and output sizes of deep learning layers on the performance of our proposed method. Experimental results show 0.96-2.1x speedup for small sizes and 1.2-6.7x speedup for mid to large sizes. Applying our proposal to a real-world speech recognition model, Mozilla DeepSpeech, we proved that our method achieves 1.56-2.11x end-to-end speedup compared to the state-of-the-art, depending on the bit-width employed.
