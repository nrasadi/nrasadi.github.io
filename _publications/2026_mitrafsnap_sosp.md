---
title: "Build Less, Pull Less, Restart Never: Fast Container Image Distribution and In-Place Updates"
seo_title: "MitraFSnap: Lazy Pulls and In-Place Container Updates (SOSP 2026)"
slug: "mitrafsnap"
featured: true
topic: "Container images"
tags: "Edge Computing, Deep Learning, Distributed Systems, Distributed Deep Learning, Containers, Orchestration, Scalable Deep Learning, File Storage, File Distribution, In-Place Updates"
authors: "Navidreza Asadi, Bohdan Garchu, Giovanni Bartolomeo, Jörg Ott, Wolfgang Kellerer"
type: "c"
place: "ACM Symposium on Operating Systems Principles Posters (SOSP) 2026"
date: "2026/09/29"
# status: "a"
# award: "Best Poster Award"
# pdf: https://2026.sosp.org/assets/papers/2026-sosp-paper13.pdf
# link: "https://2026.sosp.org/assets/papers/2026-sosp-paper13.pdf"
bibtex: |
  @inproceedings{asadi2026sosp,
    title={Build Less, Pull Less, Restart Never: Fast Container Image Distribution and In-Place Updates},
    author={Asadi, Navidreza and Garchu, Bohdan and Bartolomeo, Giovanni and Ott, Jörg and Kellerer, Wolfgang},
    booktitle={The 32nd ACM Symposium on Operating Systems Principles (SOSP)},
    year={2026},
    publisher={Association for Computing Machinery}
  }
summary: "MitraFSnap builds container images of large models quickly, pulls them lazily, and updates a running container in place without a restart."
problem: "Large files such as model weights make container images slow to build and pull. An update to these files normally replaces the container, so the service stops and loads everything again."
contributions: ["An OCI-compatible builder, registry, and containerd snapshotter for images with large artifacts.", "2DFS allotments with stargz chunk indexes, so a worker prefetches some files and streams the rest.", "In-place refresh of the mounted layers of a running container at chunk granularity."]
cite_when: "Cite for lazy loading of container images, distribution of large model files, and live in-place updates of running containers in cloud and edge clusters."
results: ["Qwen3.5 9B builds in roughly 75 to 95 s, against 180 to 580 s with Docker.", "Updates finish 57.5 to 62.5× faster than with eStargz and 69.2 to 85.9× faster than with plain OCI images."]
teaser:
  src: /statics/photos/papers/mitrafsnap.png
  alt: "The MitraFSnap architecture with the image builder, the registry with a prefetch partitioner, and a worker node whose snapshotter refreshes mounted layers in place"
  caption: "Figure 1 of the poster abstract. Builder, registry, and worker node of MitraFSnap."
---
We present MitraFSnap, an OCI-compatible build, registry, and runtime system for large artifacts distribution in containerized environments. MitraFSnap extends the containers ecosystem with a unique solution offering a highly efficient build for large images, on-demand file fetching, and live image updates without container restart. We propose a novel architecture built from a combination of 2DFS for the build and storage path and on the eStargz snapshotter for the lazy loading runtime. Additionally, we add a brand new capability for in-place container live updates.
