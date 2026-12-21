---
title: "Reading Glucometer Screens with a Phone, the Cloud, and an Ensemble"
description: "A phone model and a cloud model read glucometer photos together, reaching 97.7% accuracy and working offline, with 45 times less upload data."
date: 2023-02-14
categories:
  - Paper
tags: [Mobile-Cloud Computing, Ensemble Learning, Object Detection, Smart Health]
paper_slug: glucometer-ensemble
photo:
  link: /statics/photos/posts/glucometer-ensemble.svg
  alt: "A smiling glucometer shows 11.9 to a phone. The phone sends a small grey photo to a cloud, and the two answers meet in a green bubble that reads 11.9."
visible: true
---

Mobile health apps help people with diabetes keep track of their blood sugar, but most of them still rely on manual entry. A patient may test four or five times a day, and after each test, they read the number on the glucometer screen and type it into the app. People skip entries and make typing mistakes, and medical specialists report that some patients enter values closer to normal than the real ones. Glucometers with Bluetooth exist, but they are more expensive and hold less than one percent of the market, so in many countries patients own a cheap device with a plain digital screen.

[An Ensemble Mobile-Cloud Computing Method for Affordable and Accurate Glucometer Readout](/publication/glucometer-ensemble), arXiv 2023
{: .download}

In this work with Maziar Goudarzi at Sharif University of Technology, we wanted to know: _can a phone camera read the glucometer screen accurately enough for daily use, even when the network is weak or missing?_
{: .info}

Reading a few digits from a photo sounds like a solved task, but it is not. Glucometers differ in fonts, screen colors, backlight and units, and the screen also shows the date, the time and some icons. The best published method at the time read 51.5% of images correctly and covered two device models, and a general text recognition engine (Tesseract) stayed below 10%. On top of that, no large labeled dataset existed, and many of the people we wanted to serve live where mobile internet is slow. A large model in the cloud is accurate but stops working when the network drops, and a compact model on the phone always answers but makes more mistakes. We wanted the accuracy of the first and the availability of the second, with a light upload.

## Approach

We treat the task as object detection. The digits and the decimal point are objects with bounding boxes, and a short post-processing step orders the boxes into a string such as "11.9". Both detectors follow the single-shot detector (SSD) design. The cloud one uses a ResNet-50 backbone, and the phone one borrows from MobileDets, a detector family for mobile CPUs.

When the user takes a photo, the phone runs its own model and sends the image to the cloud in parallel. Once both predictions arrive, our ensemble step matches boxes that the two models place at slightly different positions and combines their confidence scores. The decimal point needs special care, since its box overlaps the neighboring digits and a standard overlap filter would simply delete it. If the cloud is unreachable, the user still gets the phone's answer.

For slow connections, the phone shrinks the image, converts it from RGB to HSV, and uploads only the brightness channel. The cloud fills the two missing channels with constants before inference.

Training data was the other problem. We wrote a data synthesizer that turns a handful of real photos into new ones with correct boxes, by changing digits, fonts, colors, angles, lighting, blur and noise, and generated one million labeled samples this way. As a side effect, training on these samples pushes the models towards features that do not depend on color, which is why the brightness channel is enough for the cloud model.

## Results

We tested on 300 photos that real users took of many glucometer models, and on a public dataset from the University of Oxford with two devices.

- The ensemble reads 97.7% of our test photos correctly. The phone and cloud models alone stay around 89 to 90%, so merging them adds 7.3 percentage points.
- On the Oxford dataset, we reach 92.1% after fine-tuning, against 51.5% for the earlier method, and 89.8% without seeing its training set at all.
- The phone answers in 260 ms with its GPU and 360 ms on the CPU.
- Compression cuts the upload by 45 times for less than 1% accuracy loss, or by 90 times for about 2%. With 512 Kbps of bandwidth and a round-trip time of 100 ms, a cloud answer still arrives in under half a second.

We also compared our service with mobile-only, cloud-only, split computing and early exit designs, and it gave the best mix of accuracy and availability under excellent, poor and missing connectivity.

The code, including the data synthesizer, is on [GitHub](https://github.com/nrasadi/glucometer-reading).
