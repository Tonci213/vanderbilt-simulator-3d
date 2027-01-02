CREATE TABLE `game_play_sessions` (
	`play_id` text PRIMARY KEY NOT NULL,
	`browser_id` text NOT NULL,
	`started_at` integer,
	`last_seen` integer NOT NULL,
	`ended_at` integer,
	`sample_no` integer NOT NULL,
	`state` text NOT NULL,
	`mode` text NOT NULL,
	`active_seconds` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `game_play_recent` ON `game_play_sessions` (`last_seen`);--> statement-breakpoint
CREATE INDEX `game_play_browser` ON `game_play_sessions` (`browser_id`,`last_seen`);