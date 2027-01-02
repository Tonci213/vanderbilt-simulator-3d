CREATE TABLE `game_analytics_names` (
	`browser_id` text PRIMARY KEY NOT NULL,
	`nickname` text NOT NULL,
	`revoked` integer DEFAULT 0 NOT NULL
);
