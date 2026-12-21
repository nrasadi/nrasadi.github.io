---
title: "An Ensemble Mobile-Cloud Computing Method for Affordable and Accurate Glucometer Readout"
slug: "glucometer-ensemble"
seo_title: "Glucometer Reading with a Mobile-Cloud Ensemble (arXiv 2023)"
teaser:
  src: /statics/photos/papers/glucometer-ensemble.png
  alt: "Architecture diagram. On the edge side, the phone captures and pre-processes an image, calls the cloud inference API, runs its own detector, merges both results, and post-processes them. On the cloud side, web services run the cloud detector and storage keeps images with corrected labels."
  caption: "Our mobile-cloud architecture (Figure 3 of the paper)."
topic: "Edge and tiny ML"
doi: "10.48550/arXiv.2301.01758"
tags: "Edge Computing, Deep Learning, Distributed Systems, Distributed Deep Learning, Efficient Deep Learning, Scalable Deep Learning, Smart Health"
authors: "Navidreza Asadi, Maziar Goudarzi"
type: "r"
date: "2022/01"
status: #"a"
code: "https://github.com/nrasadi/glucometer-reading"
pdf: "https://arxiv.org/pdf/2301.01758.pdf"
link: "https://arxiv.org/abs/2301.01758"
visible: true
bibtex: |
  @article{asadi2023ensemble,
    title={An Ensemble Mobile-Cloud Computing Method for Affordable and Accurate Glucometer Readout},
    author={Asadi, Navidreza and Goudarzi, Maziar},
    journal={CoRR:2301.01758},
    year={2023},
    doi={10.48550/arXiv.2301.01758}
  }
summary: "We read glucometer screens from phone photos by merging a phone model and a cloud model, reaching 97.7% accuracy with 45x less upload."
problem: "Patients without connected glucometers type readings into health apps by hand. This is tiring and causes errors. Reading the screen from a photo needs high accuracy with little training data, and an answer even without a network."
contributions: ["An ensemble that merges digit boxes from a phone detector and a cloud detector, with the phone as a fallback.", "A simple compression step that uploads the brightness channel of the image alone.", "A data synthesizer that produced one million labeled training images from real photos.", "Open-source code."]
results: ["97.7% accuracy on 300 user photos and 92.1% on the Oxford dataset, against 51.5% for the previous best method.", "45x less upload for under 1% accuracy loss, with answers in under 500 ms at 512 Kbps.", "Better availability than mobile-only, cloud-only, split computing, and early exit designs."]
cite_when: "Cite this paper for mobile-cloud collaborative inference, digit reading from medical device screens, synthetic training data for detection, or the trade-off between accuracy and availability in mobile health apps."
---
Despite essential efforts towards advanced wireless medical devices for regular monitoring of blood properties, many such devices are not available or not affordable for everyone in many countries. Alternatively using ordinary devices, patients ought to log data into a mobile health-monitoring manually. It causes several issues: (1) clients reportedly tend to enter unrealistic data; (2) typing values several times a day is bothersome and causes clients to leave the mobile app. Thus, there is a strong need to use now-ubiquitous smartphones, reducing error by capturing images from the screen of medical devices and extracting useful information automatically. Nevertheless, there are a few challenges in its development: (1) data scarcity has led to impractical methods with very low accuracy: to our knowledge, only small datasets are available in this case; (2) accuracy-availability tradeoff: one can execute a less accurate algorithm on a mobile phone to maintain higher availability, or alternatively deploy a more accurate and more compute-intensive algorithm on the cloud, however, at the cost of lower availability in poor/no connectivity situations. We present an ensemble learning algorithm, a mobile-cloud computing service architecture, and a simple compression technique to achieve higher availability and faster response time while providing higher accuracy by integrating cloud- and mobile-side predictions. Additionally, we propose an algorithm to generate synthetic training data which facilitates utilizing deep learning models to improve accuracy. Our proposed method achieves three main objectives: (1) $$92.1\%$$ and $$97.7\%$$ accuracy on two different datasets, improving previous methods by $$40\%$$, (2) reducing required bandwidth by $$45{\times}$$ with $$1\%$$ drop in accuracy, (3) and providing better availability compared to mobile-only, cloud-only, split computing, and early exit service models.
