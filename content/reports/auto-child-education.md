---
title: 'Auto Child Education'
description: 'The scoring behind a Europa Universalis V mod that assigns each child an education from their traits.'
project: 'auto-child-education'
---

A Europa Universalis V mod that assigns every child the education matching their strongest aptitude modifier, so I never have to pick one by hand. It has about 24,500 Steam Workshop subscribers.

Each education is worth a bonus to the stats it teaches, so a child already sitting in administrative education reads as talented at administration. The monthly pass strips the current education's bonus off first and compares what is left:

```clausewitz
# Compute base modifiers by removing current education bonuses
if = {
	limit = { has_child_education = administrative_education }
	save_temporary_scope_value_as = { name = base_adm value = { value = scope:curr_adm subtract = 0.75 } }
	save_temporary_scope_value_as = { name = base_dip value = { value = scope:curr_dip subtract = 0.25 } }
	save_temporary_scope_value_as = { name = base_mil value = { value = scope:curr_mil subtract = 0.25 } }
}
```

With the base modifiers recovered, the comparison is a ladder: three strict specialists, then the three two-way ties that traits like Ambitious (+0.33 ADM, +0.33 DIP), Gallant, and Shrewd produce, then the all-equal case. Ties resolve ADM > DIP > MIL rather than by whichever comparison happened to come first.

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

Prodigy, gifted, slow, and idiot move all three stats equally, so they carry no signal and land in the all-equal branch. Sending all of them to the same education would be an arbitrary choice made hundreds of times a campaign, so they rotate through ADM, DIP, MIL off a counter on the country:

```clausewitz
owner = {
	change_variable = { name = ace_generalist_counter add = 1 }
	if = {
		limit = { var:ace_generalist_counter >= 3 }
		set_variable = { name = ace_generalist_counter value = 0 }
	}
}
```

The pass hangs off the country monthly pulse, which is the kind of hook that gets expensive later in a campaign. It skips AI countries at the trigger, and marks each child once processed, so a child is evaluated on the month its traits are revealed and never again:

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

Per-month work is proportional to children whose traits are new, not to the size of the court. Heirs, crown estate children, and prodigies stay behind toggles, along with the option to put heirs and crown estate children into expensive education.
