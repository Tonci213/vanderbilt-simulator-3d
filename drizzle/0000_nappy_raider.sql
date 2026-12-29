CREATE TABLE `visitors` (
	`ticket` text PRIMARY KEY NOT NULL,
	`sid` text NOT NULL,
	`space` text NOT NULL,
	`px` integer NOT NULL,
	`pz` integer NOT NULL,
	`heading` integer NOT NULL,
	`beneath` integer NOT NULL,
	`waved` integer NOT NULL,
	`seen` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `space_recent` ON `visitors` (`space`,`seen`);--> statement-breakpoint
CREATE INDEX `expired` ON `visitors` (`seen`);