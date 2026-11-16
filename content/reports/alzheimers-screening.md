---
title: 'A random forest over synthetic Alzheimer’s records'
description: 'Five intake columns reproduce the diagnosis in a public synthetic set. The ablation, the cutoff, and a row number ranked sixth.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
The dataset is Rabie El Kharoua's public Alzheimer's set: 2,149 synthetic records, 34 feature columns, one label. Six records are held out. The remaining 2,143 score out of bag, 1,386 negative and 757 positive.

The three scores and two reports reproduce the label on their own. They reach 94.17% out-of-bag accuracy against 94.73% for all 34 columns. Without them, accuracy falls to 42.04%, and the forest flags 1,099 of 1,386 healthy records.

## The columns

| Order | Count | Names |
| --- | --- | --- |
| given | 4 | age, gender, ethnicity, education |
| measured | 12 | BMI, two blood-pressure values, four cholesterol values, sleep quality, diet quality, physical activity, smoking, alcohol |
| flag | 6 | family history, cardiovascular disease, diabetes, depression, head injury, hypertension |
| score | 3 | MMSE, FunctionalAssessment, ADL |
| report | 7 | memory complaints, behavioral problems, confusion, disorientation, personality changes, difficulty with tasks, forgetfulness |

Two columns are not observations. `DoctorInCharge` holds one value across all 2,149 rows. `PatientID` is a row number.

## The cutoff

```r
final_model <- randomForest(
  x = x_train, y = y_train,
  ntree = 3000, mtry = 10,
  cutoff = c(0.7, 0.3),   # lower the bar for the positive class
  importance = TRUE
)
```

| Metric | 0.5 / 0.5 | 0.7 / 0.3 |
| --- | --- | --- |
| Accuracy | 95.05 | 94.73 |
| Recall | 91.81 | 97.89 |
| Precision | 94.05 | 88.42 |
| F1 | 92.91 | 92.92 |

Both columns come from one forest at two cutoffs. The grid search ranks candidates by recall and returns mtry 10 with ntree 3000. Recall moves from 91.81% to 97.89% at a cost of 0.32 points of accuracy. At 0.7/0.3 the forest misses 16 of 757 positive records. It flags 97 of 1,386 healthy records, 7.0%: one follow-up for every fourteen patients screened clear.

## The ranking

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
  <figcaption class="figure-caption">Eight of the 34 columns.</figcaption>
</figure>

`PatientID` ranks sixth at 101.63, above every column in the table. Its values are unique integers from 4,751 to 6,899. Correlation with the label is 0.041. A monotone integer splits cleanly, so permutation destroys real splits and the column scores.

Below it the remaining columns fall to between 2.68 and −4.02. On 2,143 records, none of those separates from zero.

I led a three-person team on this for CSC 659 at SF State in Summer 2025.
