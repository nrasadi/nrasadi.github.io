---
title: "FullPack: Full Vector Utilization for Sub-Byte Quantized Inference on General Purpose CPUs"
slug: "fullpack-arxiv"
seo_title: "FullPack: Sub-Byte Quantized Inference on CPUs (arXiv Preprint 2022)"
teaser:
  src: /statics/photos/papers/fullpack-arxiv.png
  alt: "Diagram of one 16-byte block of 4-bit weights. A left shift and an arithmetic right shift extract weights 1 to 16 with their signs, an arithmetic right shift extracts weights 17 to 32, and both halves are multiplied with activations and summed into the output."
  caption: "Processing a 16-byte block of 4-bit weights for the W4A8 model (Figure 3 of the preprint)."
topic: "Edge and tiny ML"
tags: "Edge Computing, Deep Learning, Efficient Deep Learning, Quantization, Vector Processing"
authors: "Hossein Katebi, Navidreza Asadi, Maziar Goudarzi"
type: "r"
# status: "a"
date: "2022/02"
pdf: "https://arxiv.org/pdf/2211.06982.pdf"
link: "https://arxiv.org/abs/2211.06982"
code: "https://github.com/shkatebi97/FullPack"
bibtex: |
  @article{katebi2024fullpack,
    title={FullPack: Full Vector Utilization for Sub-Byte Quantized Matrix-Vector Multiplication on General Purpose CPUs},
    author={Katebi, Hossein and Asadi, Navidreza and Goudarzi, Maziar},
    journal={IEEE Computer Architecture Letters},
    volume={23},
    number={2},
    pages={142--145},
    year={2024},
    publisher={IEEE},
    doi={10.1109/LCA.2024.3370402}
  }

  @article{katebi2022fullpack,
    title={FullPack: Full Vector Utilization for Sub-Byte Quantized Inference on General Purpose CPUs},
    author={Katebi, Hossein and Asadi, Navidreza and Goudarzi, Maziar},
    journal={arXiv preprint arXiv:2211.06982},
    year={2022},
    doi={10.48550/arXiv.2211.06982}
  }
doi: "10.48550/arXiv.2211.06982"
cite_also: fullpack   # the other FullPack paper; both are offered for citation
misc:
    - title: "Full paper version. A shorter version is accepted at IEEE CAL."
summary: "The full version of FullPack, with packing layouts and kernels for 4-, 2-, and 1-bit models and a detailed study on a cycle-accurate simulator."
problem: "CPU vector instructions have no sub-byte data types. Methods such as ULPPACK leave empty bits between packed values and waste memory space and bandwidth."
contributions: ["Memory layouts and GEMV kernels for 4-, 2-, and 1-bit data that use every bit in memory and in vector registers.", "Integration into TensorFlow Lite and a gem5 comparison with nine production methods, including Ruy, XNNPack, GEMMLOWP, and ULPPACK."]
results: ["0.96-2.1x speedup for small layers and 1.2-6.7x for mid-sized and large layers.", "1.56-2.11x end-to-end speedup on Mozilla DeepSpeech."]
cite_when: "Cite this preprint for the full design and gem5 evaluation of FullPack, and the IEEE Computer Architecture Letters version (2024) for the peer-reviewed result."
---
Although prior art has demonstrated negligible accuracy drop in sub-byte quantization---where weights and/or activations are represented by less than 8 bits---popular SIMD instructions of CPUs do not natively support these datatypes. While recent methods, such as ULPPACK, are already using sub-byte quantization on general-purpose CPUs with vector units, they leave out several empty bits between the sub-byte values in memory and in vector registers to avoid overflow to the neighbours during the operations. This results in memory footprint and bandwidth-usage inefficiencies and suboptimal performance. In this paper, we present memory layouts for storing, and mechanisms for processing sub-byte (4-, 2-, or 1-bit) models that utilize all the bits in the memory as well as in the vector registers for the actual data. We provide compute kernels for the proposed layout for the GEMV (GEneral Matrix-Vector multiplication) operations between weights and activations of different datatypes (e.g., 8-bit activations and 4-bit weights). For evaluation, we extended the TFLite package and added our methods to it, then ran the models on the cycle-accurate gem5 simulator to compare detailed memory and CPU cycles of each method. We compare against nine other methods that are actively used in production including GEMLOWP, Ruy, XNNPack, and ULPPACK. Furthermore, we explore the effect of different input and output sizes of deep learning layers on the performance of our proposed method. Experimental results show 0.96-2.1x speedup for small sizes and 1.2-6.7x speedup for mid to large sizes. Applying our proposal to a real-world speech recognition model, Mozilla DeepSpeech, we proved that our method achieves 1.56-2.11x end-to-end speedup compared to the state-of-the-art, depending on the bit-width employed.
