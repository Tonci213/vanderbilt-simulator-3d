CREATE TABLE `game_geo_daily` (
	`geo_day_id` text PRIMARY KEY NOT NULL,
	`geo_id` text NOT NULL,
	`day` text NOT NULL,
	`country` text NOT NULL,
	`played` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `game_geo_day_country` ON `game_geo_daily` (`day`,`country`);