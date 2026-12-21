-- Membership application form (owner approval 21 Dec 2026): two new tables and one enum value
-- appended to staff_role.role (MEMBERSHIP_TEAM). Additive only. Staging: applied by
-- `npm run staging:migrate`. Production: NOT applied; needs the owner's explicit go-ahead, a
-- verified backup and the owner-run build flag (docs/operations/production-migration-cms.md).
CREATE TABLE `membership_application` (
	`id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`locale` enum('ta','en') NOT NULL,
	`data_enc` mediumtext NOT NULL,
	`status` enum('NEW','ACCEPTED','DECLINED') NOT NULL DEFAULT 'NEW',
	`status_changed_at` datetime(3),
	`status_changed_by_user_id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin,
	`consent_version` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`content_hash` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`notified_at` datetime(3),
	`confirmed_at` datetime(3),
	CONSTRAINT `membership_application_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `membership_birthday` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`application_id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`kind` enum('APPLICANT','SPOUSE','CHILD') NOT NULL,
	`position` tinyint unsigned NOT NULL DEFAULT 0,
	`birth_month` tinyint unsigned NOT NULL,
	`birth_day` tinyint unsigned NOT NULL,
	CONSTRAINT `membership_birthday_id` PRIMARY KEY(`id`),
	CONSTRAINT `membership_birthday_person_uq` UNIQUE(`application_id`,`kind`,`position`)
);
--> statement-breakpoint
ALTER TABLE `staff_role` MODIFY COLUMN `role` enum('CHURCH_ADMIN','CONTENT_EDITOR','PRAYER_TEAM','MEMBERSHIP_TEAM') NOT NULL;--> statement-breakpoint
ALTER TABLE `membership_application` ADD CONSTRAINT `membership_application_status_changed_by_user_id_user_id_fk` FOREIGN KEY (`status_changed_by_user_id`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `membership_birthday` ADD CONSTRAINT `membership_birthday_application_id_membership_application_id_fk` FOREIGN KEY (`application_id`) REFERENCES `membership_application`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `membership_application_created_idx` ON `membership_application` (`created_at`);--> statement-breakpoint
CREATE INDEX `membership_application_status_idx` ON `membership_application` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `membership_application_hash_idx` ON `membership_application` (`content_hash`,`created_at`);--> statement-breakpoint
CREATE INDEX `membership_birthday_md_idx` ON `membership_birthday` (`birth_month`,`birth_day`);