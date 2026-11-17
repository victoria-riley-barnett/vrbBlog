---
title: 'A random forest over synthetic Alzheimer’s records'
description: 'Five intake columns reproduce the diagnosis in a public synthetic set. The ablation, the cutoff, and a row number ranked sixth.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
2,149 synthetic records from Rabie El Kharoua's public Alzheimer's set, 34 feature columns, one label. Six held out, 2,143 scored out of bag: 1,386 negative, 757 positive.

The five strongest columns are MMSE, FunctionalAssessment, ADL, MemoryComplaints, and BehavioralProblems. Three protocol scores and two patient reports. On those five alone the forest reaches 95.10% out-of-bag accuracy — marginally ahead of all 34 columns at 94.73%, because accuracy is dominated by the healthy majority and that shorter model misses 55 cases to 16. Drop the five and it falls to 40.69%, flagging 1,146 of 1,386 healthy records.

One forest, two cutoffs. At 0.5/0.5 accuracy is 95.15, recall 91.94, precision 94.18. At 0.7/0.3, accuracy 94.73, recall 97.89, precision 88.42. Missed positives fall from 61 to 16. Healthy records flagged rise from 43 to 97, one follow-up for every fourteen screened clear. The grid search ranks by recall, which picks 0.7/0.3 at mtry 10 and ntree 3000.

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
</figure>

`PatientID` ranks sixth at 101.63, ahead of every genuine column below the top five. It is a row number: 4,751 to 6,899, unique, correlated with the label at 0.041. Below it the remaining 28 columns run from 4.35 down to −4.02, which on 2,143 records is zero.

I led a three-person team on this for CSC 659 at SF State in Summer 2025.
