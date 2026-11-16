---
title: 'A random forest over synthetic Alzheimer’s records'
description: 'Five intake columns reproduce the diagnosis in a public synthetic set. The ablation, the cutoff, and a row number ranked sixth.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
2,149 synthetic records from Rabie El Kharoua's public Alzheimer's set, 34 feature columns, one label. Six held out, 2,143 scored out of bag: 1,386 negative, 757 positive.

The five strongest columns are MMSE, FunctionalAssessment, ADL, MemoryComplaints and BehavioralProblems. Three protocol scores and two patient reports. On those five alone the forest reaches 94.17% out-of-bag accuracy. All 34 columns reach 94.73%. Without them, 42.04%, with 1,099 of 1,386 healthy records flagged.

One forest, two cutoffs. At 0.5/0.5 accuracy is 95.05, recall 91.81, precision 94.05. At 0.7/0.3, accuracy 94.73, recall 97.89, precision 88.42. Missed positives fall from 62 to 16. Healthy records flagged rise from 44 to 97, one follow-up for every fourteen screened clear. The grid search ranks by recall, which picks 0.7/0.3 at mtry 10 and ntree 3000.

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
  <figcaption class="figure-caption">Mean decrease in accuracy, eight of the 34 columns.</figcaption>
</figure>

`PatientID` ranks sixth at 101.63, ahead of every column above. It is a row number: 4,751 to 6,899, unique, correlated with the label at 0.041. Below it everything sits between 2.68 and −4.02, which on 2,143 records is zero.

I led a three-person team on this for CSC 659 at SF State in Summer 2025.
