import {
  exportBlueprintNode,
  getBlueprintExportFilename,
  type BlueprintExportFormat,
} from "@/lib/platformBlueprintExport";
import type { OperationsView } from "@/lib/operationsArchitecture";

export type OperationsArchitectureExportFormat = BlueprintExportFormat;

const OPERATIONS_EXPORT_BASENAME = "cone-drill-operations-architecture";

export function getOperationsArchitectureExportBasename(view: OperationsView, selectedNodeId: string) {
  return `${OPERATIONS_EXPORT_BASENAME}-${view}-${selectedNodeId}`;
}

export function getOperationsArchitectureExportFilename(
  format: OperationsArchitectureExportFormat,
  view: OperationsView,
  selectedNodeId: string,
) {
  return getBlueprintExportFilename(format, getOperationsArchitectureExportBasename(view, selectedNodeId));
}

export async function exportOperationsArchitectureNode(
  node: HTMLElement,
  format: OperationsArchitectureExportFormat,
  view: OperationsView,
  selectedNodeId: string,
) {
  return exportBlueprintNode(node, format, getOperationsArchitectureExportBasename(view, selectedNodeId));
}
