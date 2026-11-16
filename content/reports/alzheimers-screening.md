---
title: 'Screening for Alzheimer’s with a random forest'
description: 'A recall-optimized screen on inherited clinical labels: the cost of the cutoff, and the derivation the ranking returns.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
Random forest screen for Alzheimer's on 2,149 public synthetic records: thirty-four columns against one label, 1,389 negative to 760 positive. A missed case costs a diagnosis and a positive flag costs a follow-up, so accuracy was never the constraint. The positive class gets the lower cutoff, 0.7/0.3.

The data is an exercise in representation design before it is a screening result, and the forest is the load-bearing choice in it. Its columns arrive at distinct orders, cross-functional in origin and rigorous in derivation — five strata that cannot be swapped for one another.

## Orders of features

The chart already holds one. An instrument reads another, in units. A clinician has already collapsed a third to a bit. A protocol scores a fourth. The patient reports the fifth.

| Order | Columns |
| --- | --- |
| given | `Age`, `Gender`, `Ethnicity`, `EducationLevel` |
| measured | `BMI`, `SystolicBP`, `DiastolicBP`, `CholesterolTotal`, `CholesterolLDL`, `CholesterolHDL`, `CholesterolTriglycerides`, `SleepQuality`, `DietQuality`, `PhysicalActivity`, `Smoking`, `AlcoholConsumption` |
| held | `FamilyHistoryAlzheimers`, `CardiovascularDisease`, `Diabetes`, `Depression`, `HeadInjury`, `Hypertension` |
| scored | `MMSE`, `FunctionalAssessment`, `ADL` |
| reported | `MemoryComplaints`, `BehavioralProblems`, `Confusion`, `Disorientation`, `PersonalityChanges`, `DifficultyCompletingTasks`, `Forgetfulness` |

Thirty-two of the thirty-four columns. The two left over are identifiers rather than observations: `DoctorInCharge` is constant across all 2,149 rows, and `PatientID` is a row number.

A forest takes that spread without being told about it. Each split reads one column, so a 0/1 flag and a 0-30 instrument are the same object to a tree, and nothing needs rescaling or encoding first. The algebraic combination that makes the model work is the same property that makes it legible: any one column's contribution can be priced on its own afterwards.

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
| Accuracy | 95.38 | 94.73 | −0.65 |
| Recall | 93.26 | 97.89 | +4.63 |
| Precision | 93.63 | 88.42 | −5.21 |
| F1 | 93.44 | 92.92 | −0.52 |

Missed cases fall from 51 to 16, and false positives rise from 48 to 97.

## The ranking returns the orders

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
  <figcaption class="figure-caption">Eight of the 34 columns. The rest sit between 2.68 and −4.02.</figcaption>
</figure>

Sorted by mean decrease in accuracy, the columns come back by proximity to the label rather than by clinical interest. The three scored instruments and the two reports sit on top because the label was reached from those five questions. A screen built from them is not predicting disease; it is re-deriving a referral a clinician already made, faster, with the cutoff moved.

The pink bar is `PatientID`: 101.63, above every demographic and every lab value, and a row number. Correlation with the label is 0.04; the class means sit 53 IDs apart against standard deviations near 620. A monotone integer splits apart anyway, and permuting that column destroys the splits, so it scores. Permutation importance prices the splits a column bought, not the patient in front of you.

Below the fifth rank sits the ground where the model would have had to learn something, and it did not. Age and education land 83 times further down. `FamilyHistoryAlzheimers`, the risk factor the literature names first, comes out at −0.62 — below zero, so the trees did better with it scrambled. Depression and head injury land beside it. That is the expected result when the target is a function of the instruments: the real risk factors are in the data, and the label holds nothing for them to correlate with.

None of this makes an instrument-only screen useless. Those are the questions a first appointment asks anyway, and a model applies them at a consistency and a volume no clinic staffs for. The claim has to stay narrow, though. The cutoff bought recall, and the ranking is legible enough to show why neither number should survive a change of dataset. The derivation is inherited. The disease is not in it.
