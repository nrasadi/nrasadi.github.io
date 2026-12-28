---
title: "Paper Deadline Tracker: Plan Your Conference Submissions"
description: "A free web page for planning conference submissions. It draws abstract deadlines, paper deadlines, notifications and conference dates as a timeline."
date: 2026-12-28
categories:
  - Tool
tags: [Research Tools, Conference Deadlines, Academic Writing, PhD]
photo:
  link: /statics/photos/posts/deadline-tracker.svg
  alt: "A sheet of paper with a face and running shoes hurries along a road past an alarm clock and three flags in orange, purple, and teal, towards a conference tent. A calendar with a smile waves from the side."
visible: true
---

Most computer science conferences ask for an abstract about a week before the full paper, and the decision comes two to four months later. Systems and security conferences often have two or more submission cycles per year, and in general a paper cannot be under review at two of them at the same time. Because of this rule, the decision date of one conference matters for the submission deadline of the next one.

There are good public lists of deadlines, such as [CCF Deadlines](https://ccfddl.com/), but they do not know about our own papers. For those, people usually keep a spreadsheet, and it is hard to see in a spreadsheet which dates overlap. I made a small web page that draws the same table as a timeline.

[Paper Deadline Tracker](/resources/paper_deadline_tracker), also available with [example data](/resources/paper_deadline_tracker?example)
{: .download}

![Timeline of the deadline tracker with example data. Each conference is a horizontal bar with colored segments for the abstract, the paper, the notification, and the conference.](/statics/photos/posts/deadline-tracker-timeline.png)

Each row is one submission. The orange part ends at the abstract deadline, the purple part at the paper deadline, and the teal part when the authors are notified. Gray is the time until the conference, and the conference itself is blue.

## An example from this season

Suppose we submitted a paper to the fall deadline of EuroSys 2027. The authors are notified on January 29. If the paper is rejected, it is already too late for ICML and for the first cycle of CCS, since their abstracts are due on January 14 and January 11. The second cycle of CCS, with abstracts due on April 12, is still possible. For a paper at NSDI the situation is different, because the notification was on December 8 and there are almost five weeks left until the first CCS deadline.

All of these dates are public when we choose where to submit, so we can look at the fallback options at that point.

## Using the tracker

For each submission you fill in the dates, the location, the submission link, a status (for example writing, submitted or rejected) and your notes. Deadlines that are less than three weeks away are highlighted, and those within one week get a stronger color. Both limits can be changed. The table can be saved as a CSV file, exported to Google Calendar, Outlook and other calendars, or downloaded as an image together with the timeline.

A few notes:

- The dates have to be typed in by hand. Please take them from the website of the conference and check them again later, as deadlines are sometimes extended.
- There is no account and your entries are not uploaded. They are stored in your browser, which also means that they disappear if you clear the browser data, unless you have saved the CSV file.
- The calendar file includes your notes. Remove them first if you want to share it with others.
- The dates in the example come from real conferences, but the papers, notes and statuses are made up.

If you find a mistake or miss a feature, you can reach me through the contact form in the menu. There are also grading sheets for theses and posters on the [resources page](/resources).
