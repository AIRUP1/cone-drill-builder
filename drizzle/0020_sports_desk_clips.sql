CREATE TABLE IF NOT EXISTS `sports_newsletter_issues` (
  `id` int AUTO_INCREMENT NOT NULL,
  `ownerOpenId` varchar(64) NOT NULL,
  `title` varchar(255) NOT NULL,
  `editionJson` text NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `sports_newsletter_issues_id` PRIMARY KEY(`id`)
);

CREATE TABLE IF NOT EXISTS `drill_clips` (
  `id` int AUTO_INCREMENT NOT NULL,
  `ownerOpenId` varchar(64) NOT NULL,
  `title` varchar(255) NOT NULL,
  `drillName` varchar(128) NOT NULL,
  `sport` varchar(64) NOT NULL DEFAULT 'Football',
  `videoS3Key` varchar(512) NOT NULL,
  `videoUrl` text NOT NULL,
  `aspectRatio` varchar(16) NOT NULL DEFAULT 'landscape',
  `cameraPreset` varchar(32),
  `teamName` varchar(128),
  `jerseyNumber` varchar(8),
  `durationSeconds` int,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `drill_clips_id` PRIMARY KEY(`id`)
);

CREATE TABLE IF NOT EXISTS `drill_clip_shares` (
  `id` int AUTO_INCREMENT NOT NULL,
  `clipId` int NOT NULL,
  `teamId` int NOT NULL,
  `permission` enum('view','comment') NOT NULL DEFAULT 'view',
  `sharedByOpenId` varchar(64) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `drill_clip_shares_id` PRIMARY KEY(`id`),
  CONSTRAINT `drill_clip_team_share_unique` UNIQUE(`clipId`,`teamId`)
);

CREATE INDEX `drill_clip_shares_team_idx` ON `drill_clip_shares` (`teamId`);

CREATE TABLE IF NOT EXISTS `drill_clip_feedback` (
  `id` int AUTO_INCREMENT NOT NULL,
  `clipId` int NOT NULL,
  `teamId` int NOT NULL,
  `coachOpenId` varchar(64) NOT NULL,
  `message` text NOT NULL,
  `focusArea` varchar(64),
  `timestampSeconds` int,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `drill_clip_feedback_id` PRIMARY KEY(`id`)
);

CREATE INDEX `drill_clip_feedback_clip_idx` ON `drill_clip_feedback` (`clipId`);
CREATE INDEX `drill_clip_feedback_team_idx` ON `drill_clip_feedback` (`teamId`);
