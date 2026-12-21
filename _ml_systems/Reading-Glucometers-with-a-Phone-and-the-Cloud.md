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

A person with diabetes may test their blood sugar four or five times a day. After each test, the glucometer shows a number on its screen, and the person opens a health app and types the number in. This gets tiring quickly. People skip entries and make typing mistakes, and medical specialists report that some patients enter values closer to normal than the real ones. Glucometers with Bluetooth exist, but they cost more and hold less than one percent of the market. In many countries, patients own a cheap device with a plain digital screen.

A phone camera could read that screen instead of the patient. In [our paper](/publication/glucometer-ensemble), written with Maziar Goudarzi at Sharif University of Technology, we describe a system that does this accurately enough for daily use, even with a weak network.

## Harder than it looks

Reading a few digits from a photo sounds like a solved task. In practice, glucometers differ in fonts, screen colors, backlight, and units, and the screen also shows the date, the time, and icons. The best published method at the time read 51.5% of images correctly, and it covered two device models. A general text recognition engine (Tesseract) stayed below 10%.

Two more obstacles came on top. No large labeled dataset existed for this task, and many of the people we wanted to serve live where mobile internet is slow or missing. A large model in the cloud is accurate but stops helping when the network drops. A compact model on the phone always answers, though it makes more mistakes. Our aim was a reader that keeps the accuracy of the cloud and the availability of the phone, with a light upload.

## Two detectors, one answer

We frame the task as object detection. The digits and the decimal point of the reading are objects with bounding boxes, and a short post-processing step orders the boxes into a string such as "11.9". Both detectors follow the single-shot detector (SSD) design. The cloud one uses a ResNet-50 backbone, and the phone one borrows from MobileDets, a detector family for mobile CPUs.

When the user takes a photo, the phone starts its own model and sends the image to the cloud in parallel. Once both predictions arrive, our ensemble step merges them. It matches boxes that the two models place at slightly different positions and combines their confidence scores. The decimal point needs special care, because its box overlaps the digits next to it and a standard overlap filter would delete it. If the cloud is unreachable, the user still gets the phone's answer.

For slow connections, we added a simple compression step. The phone shrinks the image, converts it from RGB to HSV color space, and uploads the brightness channel alone. The cloud fills the two missing channels with constants before inference.

## Training data from a handful of photos

Deep detectors need many labeled examples, and we had few. We therefore wrote a data synthesizer that turns real photos into new ones with correct boxes. It changes digits, fonts, colors, angles, lighting, blur, and noise, so the variety among glucometers turns into training data. We generated one million labeled samples. Training on these samples also pushes the models to learn features that do not depend on color. For this reason, the brightness channel is enough for the cloud model.

## What the numbers say

We tested on 300 photos that real users took of many glucometer models, and on a public dataset from the University of Oxford with two devices.

- The ensemble reads 97.7% of our test photos correctly. Alone, the phone and cloud models stay around 89 to 90%, so merging them adds 7.3 percentage points.
- On the Oxford dataset, we reach 92.1% after fine-tuning, against 51.5% for the earlier method. Without seeing its training set at all, our models still read 89.8%.
- The phone answers in 260 ms with its GPU and 360 ms on the CPU.
- Compression cuts the upload by 45 times for less than 1% accuracy loss, or by 90 times for about 2%. With 512 Kbps of bandwidth and a round-trip time of 100 ms, a cloud answer still arrives in under half a second.

Against mobile-only, cloud-only, split computing, and early exit designs, our service gave the best mix of accuracy and availability with excellent, poor, and missing connectivity.

The code, including the data synthesizer, is on [GitHub](https://github.com/nrasadi/glucometer-reading).
