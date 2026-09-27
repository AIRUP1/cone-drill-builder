CREATE TABLE IF NOT EXISTS `platform_blueprint_stage_overrides` (
  `id` int AUTO_INCREMENT NOT NULL,
  `stageId` int NOT NULL,
  `accountableOwner` varchar(128) NOT NULL,
  `ownerMandate` varchar(512) NOT NULL,
  `updatedByOpenId` varchar(64) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `platform_blueprint_stage_overrides_id` PRIMARY KEY(`id`),
  CONSTRAINT `platform_blueprint_stage_unique` UNIQUE(`stageId`)
);

CREATE TABLE IF NOT EXISTS `platform_blueprint_kpi_overrides` (
  `id` int AUTO_INCREMENT NOT NULL,
  `stageId` int NOT NULL,
  `kpiKey` varchar(64) NOT NULL,
  `targetValue` decimal(12,3) NOT NULL,
  `actualValue` decimal(12,3) NOT NULL,
  `cadence` varchar(64) NOT NULL,
  `dataSource` varchar(128) NOT NULL DEFAULT 'Planning baseline',
  `updatedByOpenId` varchar(64) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `platform_blueprint_kpi_overrides_id` PRIMARY KEY(`id`),
  CONSTRAINT `platform_blueprint_kpi_stage_key_unique` UNIQUE(`stageId`,`kpiKey`)
);

CREATE INDEX `platform_blueprint_kpi_stage_idx` ON `platform_blueprint_kpi_overrides` (`stageId`);
