CREATE TABLE IF NOT EXISTS `platform_blueprint_kpi_history` (
  `id` int AUTO_INCREMENT NOT NULL,
  `stageId` int NOT NULL,
  `kpiKey` varchar(64) NOT NULL,
  `actualValue` decimal(12,3) NOT NULL,
  `dataSource` varchar(128) NOT NULL DEFAULT 'Planning baseline',
  `recordedByOpenId` varchar(64) NOT NULL,
  `recordedAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `platform_blueprint_kpi_history_id` PRIMARY KEY(`id`)
);

CREATE INDEX `platform_blueprint_history_kpi_idx` ON `platform_blueprint_kpi_history` (`stageId`,`kpiKey`,`recordedAt`);
