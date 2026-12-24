-- Songs and articles (website redesign, owner approval 24 Dec 2026): two new tables, two enum
-- values appended to content_item.type (SONG, ARTICLE) and one empty column (review_note). Additive only; no existing row changes.
-- Production: NOT applied; needs the owner's explicit go-ahead, a verified backup and the owner-run
-- build flag (docs/operations/production-migration-cms.md). Apply it before this version is deployed.
CREATE TABLE `article_detail` (
	`item_id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`topic_ta` varchar(80) NOT NULL DEFAULT '',
	`topic_en` varchar(80) NOT NULL DEFAULT '',
	`writer` varchar(120) NOT NULL DEFAULT '',
	`cover_alt_ta` varchar(300) NOT NULL DEFAULT '',
	`cover_alt_en` varchar(300) NOT NULL DEFAULT '',
	`cover_asset_id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin,
	CONSTRAINT `article_detail_item_id` PRIMARY KEY(`item_id`)
);
--> statement-breakpoint
CREATE TABLE `song_detail` (
	`item_id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
	`singer_ta` varchar(200) NOT NULL DEFAULT '',
	`singer_en` varchar(200) NOT NULL DEFAULT '',
	`language` enum('TA','ML','EN','HI','TA_ML') NOT NULL DEFAULT 'TA',
	`length` varchar(8) NOT NULL DEFAULT '',
	`shared_on` date,
	`video_url` varchar(500) NOT NULL DEFAULT '',
	`cover_asset_id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin,
	CONSTRAINT `song_detail_item_id` PRIMARY KEY(`item_id`)
);
--> statement-breakpoint
ALTER TABLE `content_item` MODIFY COLUMN `type` enum('PAGE','ANNOUNCEMENT','EVENT','SERMON','MINISTRY','TESTIMONY','VERSE','SONG','ARTICLE') NOT NULL;--> statement-breakpoint
ALTER TABLE `content_item` ADD `review_note` varchar(500);--> statement-breakpoint
ALTER TABLE `article_detail` ADD CONSTRAINT `article_detail_item_id_content_item_id_fk` FOREIGN KEY (`item_id`) REFERENCES `content_item`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `article_detail` ADD CONSTRAINT `article_detail_cover_asset_id_media_asset_id_fk` FOREIGN KEY (`cover_asset_id`) REFERENCES `media_asset`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `song_detail` ADD CONSTRAINT `song_detail_item_id_content_item_id_fk` FOREIGN KEY (`item_id`) REFERENCES `content_item`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `song_detail` ADD CONSTRAINT `song_detail_cover_asset_id_media_asset_id_fk` FOREIGN KEY (`cover_asset_id`) REFERENCES `media_asset`(`id`) ON DELETE set null ON UPDATE no action;