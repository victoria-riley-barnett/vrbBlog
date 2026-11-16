---
title: 'A random forest over synthetic Alzheimer’s records'
description: 'Five intake columns reproduce the diagnosis in a public synthetic set. The ablation, the cutoff, and a row number ranked sixth.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
The dataset is Rabie El Kharoua's public Alzheimer's set. It holds 2,149 synthetic records, 34 feature columns and one label. Six records are held out. The remaining 2,143 score out of bag: 1,386 negative and 757 positive.

Five columns reproduce the label on their own. A forest trained on `FunctionalAssessment`, `ADL`, `MMSE`, `MemoryComplaints` and `BehavioralProblems` reaches 94.17% out-of-bag accuracy. All 34 columns reach 94.73%. Without those five, accuracy falls to 42.04%, and the forest flags 1,099 of 1,386 healthy records.

## The columns

The 32 observation columns arrive in five kinds.

| Kind | Count | Source |
| --- | --- | --- |
| given | 4 | the chart: age, gender, ethnicity, education |
| measured | 12 | BMI, two blood-pressure values, four cholesterol values, sleep quality, diet quality, physical activity, smoking, alcohol |
| clinical flag | 6 | family history, cardiovascular disease, diabetes, depression, head injury, hypertension |
| protocol score | 3 | MMSE, FunctionalAssessment, ADL |
| patient report | 7 | memory complaints, behavioral problems, confusion, disorientation, personality changes, difficulty with tasks, forgetfulness |

Two more columns are identifiers. `DoctorInCharge` holds one value across all 2,149 rows. `PatientID` is a row number.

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

Both columns come from one forest at two cutoffs. The grid search ranks candidates by recall and returns mtry 10 with ntree 3000. The search moves recall from 91.81% to 97.89% and takes 0.32 points of accuracy. At 0.7/0.3 the forest misses 16 of 757 positive records. It flags 97 of 1,386 healthy records, 7.0%, or one follow-up for every fourteen patients screened clear.

## The importance ranking

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
  <figcaption class="figure-caption">Eight of the 34 columns. The rest sit between 2.68 and −4.02.</figcaption>
</figure>

`PatientID` ranks sixth at 101.63, above every demographic column and every lab value. Its values are unique integers from 4,751 to 6,899. Correlation with the label is 0.041. A monotone integer splits cleanly, so permutation destroys real splits and the column scores.

Below rank six the values fall. Age scores 4.35, education 3.85, hypertension 2.19. Family history scores −0.62, head injury −2.67, depression −2.85. On 2,143 records, none of those six separates from zero.

I led a three-person team on this for CSC 659 at SF State in Summer 2025.
