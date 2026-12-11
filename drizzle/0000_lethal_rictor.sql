CREATE TABLE `jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title` text NOT NULL,
	`company_name` text NOT NULL,
	`company_logo` text,
	`company_website` text,
	`location` text NOT NULL,
	`is_remote` integer DEFAULT false NOT NULL,
	`job_type` text NOT NULL,
	`category` text NOT NULL,
	`experience_level` text NOT NULL,
	`salary_min` integer,
	`salary_max` integer,
	`currency` text DEFAULT 'USD' NOT NULL,
	`description` text NOT NULL,
	`requirements` text NOT NULL,
	`tags` text NOT NULL,
	`apply_url` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `jobs_user_id_idx` ON `jobs` (`user_id`);--> statement-breakpoint
CREATE INDEX `jobs_created_at_idx` ON `jobs` (`created_at`);--> statement-breakpoint
CREATE INDEX `jobs_category_idx` ON `jobs` (`category`);--> statement-breakpoint
CREATE INDEX `jobs_job_type_idx` ON `jobs` (`job_type`);--> statement-breakpoint
CREATE INDEX `jobs_is_remote_idx` ON `jobs` (`is_remote`);--> statement-breakpoint
CREATE TABLE `saved_jobs` (
	`user_id` text NOT NULL,
	`job_id` text NOT NULL,
	`saved_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `job_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `saved_jobs_job_id_idx` ON `saved_jobs` (`job_id`);--> statement-breakpoint
CREATE INDEX `saved_jobs_user_saved_at_idx` ON `saved_jobs` (`user_id`,`saved_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);