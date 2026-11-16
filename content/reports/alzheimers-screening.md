---
title: 'A random forest over synthetic Alzheimer’s records'
description: 'Five intake columns reproduce the diagnosis in a synthetic Alzheimer’s dataset; the cutoff and the importance ranking measure how far that reproduction carries.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
The dataset is Rabie El Kharoua's public Alzheimer's set: 2,149 synthetic patient records, thirty-four feature columns and one label. Six records sit out of scoring, leaving 2,143 scored out of bag, 1,386 negative and 757 positive.

Five columns reproduce the label on their own. A forest trained only on `FunctionalAssessment`, `ADL`, `MMSE`, `MemoryComplaints` and `BehavioralProblems` reaches 94.17% out-of-bag accuracy. All thirty-four columns reach 94.73%. Without those five, the same model falls to 42.04% and flags 1,099 of 1,386 healthy records.

So the label is a rule over the intake instruments, and the forest recovers the rule.

## The columns

Thirty-two columns are observations, arriving in five kinds. Four come from the chart: age, gender, ethnicity, education. Twelve are measured: BMI, systolic and diastolic pressure, four cholesterol values, sleep quality, diet quality, physical activity, smoking, alcohol. Six are clinical flags already reduced to yes or no: family history, cardiovascular disease, diabetes, depression, head injury, hypertension. Three are protocol scores: MMSE, FunctionalAssessment, ADL. Seven are patient reports: memory complaints, behavioral problems, confusion, disorientation, personality changes, difficulty completing tasks, forgetfulness.

A forest takes that spread as given. Each split reads one column, so a 0/1 flag and a 0-30 instrument are the same object to a tree, and no rescaling precedes the fit.

Two columns are identifiers. `DoctorInCharge` holds one value across all 2,149 rows. `PatientID` is a row number.

## The cutoff

```r
final_model <- randomForest(
  x = x_train, y = y_train,
  ntree = 3000, mtry = 10,
  cutoff = c(0.7, 0.3),   # lower the bar for the positive class
  importance = TRUE
)

TP <- oob_conf["Actual 1", "Predicted 1"]
FP <- oob_conf["Actual 0", "Predicted 1"]
FN <- oob_conf["Actual 1", "Predicted 0"]

precision_val <- TP / (TP + FP)
recall_val <- TP / (TP + FN)
f1_val <- 2 * (precision_val * recall_val) / (precision_val + recall_val)
```

| Metric | 0.5 / 0.5 | 0.7 / 0.3 | Change |
| --- | --- | --- | --- |
| Accuracy | 95.05 | 94.73 | −0.32 |
| Recall | 91.81 | 97.89 | +6.08 |
| Precision | 94.05 | 88.42 | −5.63 |
| F1 | 92.91 | 92.92 | +0.01 |

One forest, both cutoffs, out of bag. The grid search scores candidates by recall, which returns 0.7/0.3 at mtry 10 and ntree 3000. Scored by accuracy, the same search keeps the balanced threshold.

The cutoff buys 46 cases and sells 53 healthy records. Recall moves from 91.81 to 97.89; accuracy gives up 0.32 points. At 0.7/0.3 the forest misses 16 of 757 positives and flags 97 of 1,386 healthy records, 7.0%, one follow-up for every fourteen patients screened clear.

## The importance ranking

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
  <figcaption class="figure-caption">Eight of the 34 columns. The rest sit between 2.68 and −4.02.</figcaption>
</figure>

Ranked by mean decrease in accuracy, the top five are three protocol scores and two patient reports: the same five that carry the label alone. `PatientID` ranks sixth, above every demographic and every lab value.

`PatientID` is a row number, unique from 4,751 to 6,899, correlated with the label at 0.041. Permutation importance prices the splits a column bought. A monotone integer splits cleanly, so scrambling it destroys real splits, and the column scores. No patient information enters that number.

Below the top five the scores collapse: age 4.35, education 3.85, hypertension 2.19, family history −0.62, head injury −2.67, depression −2.85. On 2,143 records none of those separates from zero. That is the ablation seen from the other side: the label holds nothing for them to explain, and the forest finds nothing.

The model recovers a rule, not a disease. Its contribution is consistency: the same five questions and the same cutoff applied to every record, without fatigue or drift.

Built as a three-person CSC 659 project at SF State, Summer 2025, which I led.
