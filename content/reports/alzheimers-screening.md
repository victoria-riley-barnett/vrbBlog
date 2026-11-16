---
title: 'Screening for Alzheimer’s with a random forest'
description: 'A recall-optimized screen on inherited clinical labels: what the class cutoff buys, and what the importance ranking is really measuring.'
project: 'alzheimers-screening'
source: 'https://github.com/victoria-riley-barnett/r-alzheimers-rf/blob/main/report.md'
---
Random forest screen for Alzheimer's on 2,149 public synthetic records: 34 feature columns against one label, 1,389 negative and 760 positive. Accuracy was never the constraint, since a missed case costs a diagnosis, so the positive class gets a lower cutoff: 0.7/0.3 instead of 0.5/0.5.

## Orders of features

The columns are not one feature space. They sit at different distances from the label: things the chart already has, things a device measured, things a clinician already judged, things a protocol scored, things a patient reported. In that order:

| Order | What the value is | Columns | Best MDA |
| --- | --- | --- | --- |
| given | what the chart already has | `Age`, `Gender`, `Ethnicity`, `EducationLevel` | 4.35 |
| measured | a reading, in units | `BMI`, `SystolicBP`, `DiastolicBP`, `CholesterolTotal`, `CholesterolLDL`, `CholesterolHDL`, `CholesterolTriglycerides`, `SleepQuality`, `DietQuality`, `PhysicalActivity`, `Smoking`, `AlcoholConsumption` | 2.81 |
| held | a judgment, already a bit | `FamilyHistoryAlzheimers`, `CardiovascularDisease`, `Diabetes`, `Depression`, `HeadInjury`, `Hypertension` | 2.19 |
| scored | a protocol composite | `MMSE`, `FunctionalAssessment`, `ADL` | 362.91 |
| reported | an elicited symptom | `MemoryComplaints`, `BehavioralProblems`, `Confusion`, `Disorientation`, `PersonalityChanges`, `DifficultyCompletingTasks`, `Forgetfulness` | 266.71 |

Two columns are left over, and neither is an observation: `DoctorInCharge` is constant across all 2,149 rows, and `PatientID` is a row number.

A forest is the right architecture for that spread because it never asks the columns to be commensurable. Each split reads one column, so a 0/1 flag and a 0-30 instrument are the same kind of object to a tree, and nothing needs rescaling or encoding first. The same property is what makes the ensemble legible: it averages thousands of greedy splits, so any one column's contribution can be priced on its own. That price is the last column of the table above, and it is where this stops being about Alzheimer's.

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

## What the ranking measures

<figure class="figure">
  <img src="/assets/projects/alzheimers-importance.png" alt="Mean decrease in accuracy by feature: FunctionalAssessment 362.91, ADL 334.87, MMSE 267.28, MemoryComplaints 266.71, BehavioralProblems 196.24, PatientID 101.63, Age 4.35, EducationLevel 3.85" loading="lazy" decoding="async" />
  <figcaption class="figure-caption">Eight of the 34 columns. The rest sit between 2.68 and −4.02.</figcaption>
</figure>

Read the top five as one derivation, not five discoveries. `FunctionalAssessment`, `ADL` and `MMSE` are scored instruments: each is already a composite of many observations, produced by a protocol, on a bounded scale. `MemoryComplaints` and `BehavioralProblems` are reports the same appointment elicits. The label was reached from this same set of questions, so a screen built out of these columns is not predicting disease; it is re-deriving a referral a clinician already made, faster and with the cutoff moved.

The pink bar is `PatientID`, and it is the clearest thing on the chart. It scores 101.63, ahead of every demographic and every lab value, and it is a row number: correlation with the label is 0.04, and the two class means sit 53 IDs apart against standard deviations around 620. The forest splits a monotone integer apart anyway, and permuting that column destroys those splits, so it scores. Permutation importance prices what a column bought the trees, not what it tells you about a patient.

Below the fifth rank is where the model would have had to learn something, and it did not. Age and education sit 83 times below the top. `FamilyHistoryAlzheimers`, the risk factor the clinical literature names first, comes out at −0.62: below zero, meaning the tree did worse with it than with it scrambled. Depression and head injury land in the same place. That is what to expect when the target is a function of the instruments. The genuine risk factors are all in the data, and there is nothing in the label for them to correlate with.

## What the screen is

None of that makes an instrument-only screen useless. Those are the questions a first appointment asks anyway, and a model can apply them at a consistency and a volume no clinic staffs for. But the claim has to be the narrow one: the cutoff bought recall, and the importance hierarchy is legible enough to show why. What it did not show is that either would survive a change of dataset, because what the model learned is a derivation we were handed, not a disease.
