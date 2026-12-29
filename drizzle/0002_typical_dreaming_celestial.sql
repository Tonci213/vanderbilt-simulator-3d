CREATE TABLE `whisper_limits` (
	`id` text PRIMARY KEY NOT NULL,
	`actor` text NOT NULL,
	`other` text NOT NULL,
	`invited` integer DEFAULT 0 NOT NULL,
	`blocked` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`actor`) REFERENCES `visitors`(`ticket`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`other`) REFERENCES `visitors`(`ticket`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `whisper_actor` ON `whisper_limits` (`actor`);--> statement-breakpoint
CREATE INDEX `whisper_other` ON `whisper_limits` (`other`);--> statement-breakpoint
CREATE TABLE `whispers` (
	`id` text PRIMARY KEY NOT NULL,
	`host` text NOT NULL,
	`guest` text NOT NULL,
	`active` integer DEFAULT 0 NOT NULL,
	`expires` integer NOT NULL,
	`host_sent` integer DEFAULT 0 NOT NULL,
	`guest_sent` integer DEFAULT 0 NOT NULL,
	`messages` text DEFAULT '[]' NOT NULL,
	FOREIGN KEY (`host`) REFERENCES `visitors`(`ticket`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`guest`) REFERENCES `visitors`(`ticket`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `whisper_host` ON `whispers` (`host`);--> statement-breakpoint
CREATE INDEX `whisper_guest` ON `whispers` (`guest`);--> statement-breakpoint
CREATE INDEX `whisper_expiry` ON `whispers` (`expires`);