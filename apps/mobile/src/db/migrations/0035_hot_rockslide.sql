ALTER TABLE `capture_inbox` ADD `scratch` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `consult_request_drafts` ADD `doctor_id` text REFERENCES doctors(id);