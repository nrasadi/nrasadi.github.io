---
title: "Beyond Layers: Container Registries for Files Distribution and On-Demand Image Partitioning"
seo_title: "Beyond Layers: Container Registries for ML Model Files (EuroSys 2025)"
slug: "beyond-layers"
topic: "Container images"
tags: "Edge Computing, Deep Learning, Distributed Systems, Distributed Deep Learning, Containers, Orchestration, Scalable Deep Learning"
authors: "Giovanni Bartolomeo*, Navidreza Asadi*, Wolfgang Kellerer, Jörg Ott, Nitinder Mohan"
type: "c"
place: "ACM EuroSys 2025"
date: "2025/03/30"
# status: "a"
award: "Best Poster Award"
pdf: https://2025.eurosys.org/posters/final/eurosys25posters-final13.pdf
link: "https://2dfs.github.io/"
code: "https://github.com/2dfs"
bibtex: |
  @misc{beyondlayers2025,
    author       = {Bartolomeo, Giovanni and Asadi, Navidreza and Kellerer, Wolfgang and Ott, J{\"o}rg and Mohan, Nitinder},
    title        = {Beyond Layers: Container Registries for Files Distribution and On-Demand Image Partitioning},
    howpublished = {ACM European Conference on Computer Systems (EuroSys '25)},
    year         = {2025},
    month        = mar,
    url          = {https://2025.eurosys.org/posters/final/eurosys25posters-final13.pdf}
  }
misc:
    - title: "* Equal Contribution"
summary: "We add a two-dimensional layer to container images so that large files, such as model splits, build, cache, and download independently."
problem: "Container layers depend on the layers below them. Model weights and drivers inside images therefore cause long rebuilds after small changes, and split models need one image per split."
contributions: ["A new 2dfs.field layer that stores files as independent allotments on a grid.", "A registry that serves any part of the grid as a normal OCI image.", "A builder that creates allotments in parallel from a short JSON description."]
results: ["Builds are on average 55.9× faster than Docker for MobileNetV2 with ten splits.", "Rebuilds after a model update are 25× faster on average and up to 75× faster.", "Partitions cut on demand download with about 20 ms of extra delay."]
cite_when: "Cite this poster for the early design of two-dimensional container layers, and our USENIX ATC 2025 paper for the full 2DFS system and its evaluation."
teaser:
  src: /statics/photos/papers/beyond-layers.png
  alt: "A registry holds a 2dfs.field of colored allotments on top of three layers and serves a different image partition to each of three worker nodes"
  caption: "Figure 1 of the poster abstract. The registry cuts partitions from one 2DFS image for the workers."
---
Thanks to OCI standardization, containers now describe a complete end-to-end environment for packaging, distributing, and deploying software and its dependencies. Unfortunately, the complexity of modern applications creates use cases that are not yet supported by this technology. For example, packaging machine learning model weights in containers requires extensive build times, reduces flexibility, and forces developers to seek alternative, custom solutions. Another example is platform-specific drivers and binaries, which are often included in container fat images but involve cache invalidations for every minor change. In our work, we extend the container layered structure with a new two-dimensional filesystem layer type, specifically designed for efficient handling of large data. The proposed layer type allows highly parallelized image builds and fine-grained layer caching, while also providing a mechanism for on-demand partitions. Such partitions enable developers to request a subset of the image, e.g., containing only a portion of a machine learning model or a specific set of drivers for a given architecture. The proposed implementation is fully OCI-compliant, allowing distribution of such customized images to any container runtime with no additional effort. Our implementation, called 2DFS, achieves 56x faster build times and 25x better caching efficiency compared to Docker, while providing on-demand image partitioning with no overhead.
