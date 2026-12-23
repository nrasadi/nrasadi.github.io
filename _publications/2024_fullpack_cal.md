---
title: "FullPack: Full Vector Utilization for Sub-Byte Quantized Matrix-Vector Multiplication on General Purpose CPUs"
slug: "fullpack"
featured: true
seo_title: "FullPack: Sub-Byte Quantized Inference on ARM CPUs (IEEE CAL 2024)"
teaser:
  src: /statics/photos/papers/fullpack.png
  alt: "Diagram of one 16-byte block of 4-bit weights. A left shift and an arithmetic right shift extract weights 1 to 16 with their signs, an arithmetic right shift extracts weights 17 to 32, and both halves are multiplied with activations and summed into the output."
  caption: "Processing a 16-byte block of 4-bit weights with FullPack (Figure 3 of the arXiv preprint)."
topic: "Edge and tiny ML"
tags: "Edge Computing, Deep Learning, Efficient Deep Learning, Quantization, Vector Processing"
authors: "Hossein Katebi, Navidreza Asadi, Maziar Goudarzi"
type: "j"
# status: "a"
place: "IEEE Computer Architecture Letters (CAL)"
date: "2024/02"
# pdf: "https://arxiv.org/pdf/2211.06982.pdf"
link: "https://ieeexplore.ieee.org/abstract/document/10449368"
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
doi: "10.1109/LCA.2024.3370402"
cite_also: fullpack-arxiv   # the other FullPack paper; both are offered for citation

summary: "FullPack stores 4-, 2-, and 1-bit weights with no padding bits and unpacks them with few vector shifts, speeding up quantized inference on CPUs."
problem: "CPU vector units work on whole bytes. Methods that pack sub-byte values leave empty spacer bits between them, so part of every memory load and vector register is wasted."
contributions: ["A packing layout that uses every bit in memory and in the vector register.", "Matrix-vector kernels in ARMv8 NEON assembly, added to TensorFlow Lite."]
results: ["Up to 6.7x faster single layers, and 2.75x on average.", "1.56-2.11x end-to-end speedup on Mozilla DeepSpeech, depending on the bit width."]
cite_when: "Cite this letter for sub-byte quantized inference on general-purpose CPUs, bit packing for SIMD units, or fast low-bit matrix-vector kernels."
---
Sub-byte quantization on popular vector ISAs suffers from heavy waste of vector as well as memory bandwidth. The latest methods pack a number of quantized data in one vector, but have to pad them with empty bits to avoid overflow to neighbours. We remove even these empty bits and provide full utilization of the vector and memory bandwidth by our data-layout/compute co-design scheme. We implemented FullPack on TFLite for Vector-Matrix multiplication and showed up to 6.7x speedup, 2.75x on average on single layers, which translated to 1.56−2.11x end-to-end speedup on DeepSpeech.
