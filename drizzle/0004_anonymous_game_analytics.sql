CREATE TABLE `game_analytics_sessions` (
  `session_day_id` text PRIMARY KEY NOT NULL,
  `browser_id` text NOT NULL,
  `day` text NOT NULL,
  `first_seen` integer NOT NULL,
  `last_seen` integer NOT NULL,
  `clicks` integer NOT NULL,
  `starts` integer NOT NULL,
  `tour_starts` integer NOT NULL,
  `student_starts` integer NOT NULL,
  `tour_seconds` integer NOT NULL,
  `student_seconds` integer NOT NULL,
  `mission_completions` integer NOT NULL,
  `profile_saved` integer NOT NULL,
  `profile_new` integer NOT NULL,
  `sample_no` integer NOT NULL,
  `played` integer NOT NULL,
  `mode` text NOT NULL,
  `language` text NOT NULL,
  `level` integer NOT NULL,
  `reached_level` integer NOT NULL,
  `stage` text NOT NULL,
  `year` integer NOT NULL,
  `mission` integer NOT NULL,
  `mission_limit` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `game_analytics_day` ON `game_analytics_sessions` (`day`);
--> statement-breakpoint
CREATE INDEX `game_analytics_player` ON `game_analytics_sessions` (`browser_id`,`last_seen`);
