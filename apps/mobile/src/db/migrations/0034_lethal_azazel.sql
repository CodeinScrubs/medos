ALTER TABLE `lab_values` ADD `preset_range` integer;--> statement-breakpoint
ALTER TABLE `patients` ADD `age_estimate` integer;--> statement-breakpoint
ALTER TABLE `patients` ADD `age_unit` text;--> statement-breakpoint
ALTER TABLE `patients` ADD `age_recorded_on` text;