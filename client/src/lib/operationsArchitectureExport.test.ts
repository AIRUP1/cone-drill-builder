import { describe, expect, it } from "vitest";
import {
  getOperationsArchitectureExportBasename,
  getOperationsArchitectureExportFilename,
} from "./operationsArchitectureExport";

describe("operations architecture export", () => {
  it("names exports with the active lens and selected node", () => {
    expect(getOperationsArchitectureExportBasename("foundation", "security-reliability")).toBe(
      "cone-drill-operations-architecture-foundation-security-reliability",
    );
  });

  it("emits clear PNG and PDF download filenames", () => {
    expect(getOperationsArchitectureExportFilename("png", "flow", "operations-command")).toBe(
      "cone-drill-operations-architecture-flow-operations-command.png",
    );
    expect(getOperationsArchitectureExportFilename("pdf", "feedback", "performance-intelligence")).toBe(
      "cone-drill-operations-architecture-feedback-performance-intelligence.pdf",
    );
  });
});
