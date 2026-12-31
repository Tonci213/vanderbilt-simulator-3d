CREATE TABLE `private_game_profiles` (
	`browser_id` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`nickname` text NOT NULL,
	`major` text NOT NULL,
	`appearance` text NOT NULL,
	`study` text NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`browser_id`) REFERENCES `private_game_visitors`(`browser_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `private_game_totals` (
	`id` integer PRIMARY KEY NOT NULL,
	`unique_browsers` integer NOT NULL,
	`saved_profiles` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `private_game_visitors` (
	`browser_id` text PRIMARY KEY NOT NULL,
	`first_seen` integer NOT NULL
);
