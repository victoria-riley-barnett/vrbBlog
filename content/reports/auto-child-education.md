---
title: 'Auto Child Education'
description: 'The scoring behind a Europa Universalis V mod: recovering base aptitude, resolving the ties, and keeping a monthly pass cheap.'
project: 'auto-child-education'
---

A Europa Universalis V mod that assigns each child the education matching their strongest aptitude modifier. About 25,000 Steam Workshop subscribers.

## The base modifiers

Every education pays a bonus into the stats it teaches, so a child already sitting in one is scored as talented at it:

| Education | ADM | DIP | MIL |
| --- | --- | --- | --- |
| administrative | +0.75 | +0.25 | +0.25 |
| diplomatic | +0.25 | +0.75 | +0.25 |
| military | +0.25 | +0.25 | +0.75 |
| balanced | +0.50 | +0.50 | +0.50 |

The pass subtracts that contribution before it compares anything. Otherwise the education a child already holds is the strongest evidence that it is the right one:

```clausewitz
# Compute base modifiers by removing current education bonuses
if = {
	limit = { has_child_education = administrative_education }
	save_temporary_scope_value_as = { name = base_adm value = { value = scope:curr_adm subtract = 0.75 } }
	save_temporary_scope_value_as = { name = base_dip value = { value = scope:curr_dip subtract = 0.25 } }
	save_temporary_scope_value_as = { name = base_mil value = { value = scope:curr_mil subtract = 0.25 } }
}
```

One branch per education type, and a fallthrough that compares raw modifiers for children who have none yet.

## The ladder

Script has no sort over three values, so the comparison is a ladder: three strict specialists, then the three two-way ties the trait table actually produces — `Ambitious` at +0.33 ADM and +0.33 DIP, `Gallant` at DIP/MIL, `Shrewd` at MIL/ADM — then the all-equal branch. Ties resolve ADM, then DIP, then MIL, so the outcome does not depend on the order the branches are written:

```clausewitz
# 1. Clear ADM specialist
if = {
	limit = {
		scope:base_adm > scope:base_dip
		scope:base_adm > scope:base_mil
	}
	set_child_education = child_education:administrative_education
}
# 4. ADM-DIP tie (Ambitious trait: +0.33 adm, +0.33 dip)
else_if = {
	limit = {
		scope:base_adm >= scope:base_dip
		scope:base_adm > scope:base_mil
	}
	set_child_education = child_education:administrative_education
}
```

## Generalists

`Prodigy`, `Gifted`, `Slow` and `Idiot` move all three stats by the same amount, so every comparison ties and they arrive at the all-equal branch with nothing to separate them. Sending all of them to one education is the same arbitrary choice a few hundred times a campaign, so they rotate:

```clausewitz
owner = {
	change_variable = { name = ace_generalist_counter add = 1 }
	if = {
		limit = { var:ace_generalist_counter >= 3 }
		set_variable = { name = ace_generalist_counter value = 0 }
	}
}
```

## The monthly pass

The pass hangs off the country monthly pulse, which is the hook that has to survive a campaign a century deep, when the court is far larger than the early game ever tests. Two things hold the per-month cost down: the trigger refuses AI countries outright, and each child is marked `ace_processed` once handled, so it is evaluated on the month its traits appear and never again:

```clausewitz
ace_monthly_check = {
	trigger = {
		is_ai = no
		NOT = { has_variable = ace_disabled }
	}
	effect = {
		every_character = {
			limit = {
				ace_should_auto_educate_child = yes
			}
			select_best_child_education_trait_based = yes
			if = {
				limit = { ace_has_child_trait = yes }
				set_variable = ace_processed
			}
		}
	}
}
```

Per-month work tracks children whose traits are new, not the size of the court. What it will not do is overrule a choice made deliberately: heirs, crown estate children and prodigies sit behind toggles, and an existing expensive or orthodox education is never overwritten.
