CREATE TABLE IF NOT EXISTS `architecture_snapshots` (
  `id` varchar(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `ownerOpenId` varchar(64) NOT NULL,
  `payload` json NOT NULL,
  `createdAt` bigint NOT NULL,
  `shareTokenHash` varchar(64),
  `shareExpiresAt` bigint,
  CONSTRAINT `architecture_snapshots_id` PRIMARY KEY (`id`),
  CONSTRAINT `architecture_snapshots_shareTokenHash_unique` UNIQUE (`shareTokenHash`),
  INDEX `architecture_snapshots_created_idx` (`createdAt`, `id`)
);
