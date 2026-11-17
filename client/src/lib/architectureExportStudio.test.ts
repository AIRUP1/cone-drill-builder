import React, { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import OperationsArchitectureExportControls from "@/components/OperationsArchitectureExportControls";
import { createDefaultPlatformPerformance } from "@shared/platformBlueprint";
import type { ArchitectureReportContext } from "@shared/architectureExports";
const context: ArchitectureReportContext = {
  audience: "coach", view: "flow", selectedNodeId: "coach-team", selectedNodeTitle: "Coach & Team Pod",
  title: "Coach review", stages: createDefaultPlatformPerformance(), dataMode: "planning",
  capturedAt: 1794888000000, scorecardUpdatedAt: null,
};
function render(extra = {}) {
  return renderToStaticMarkup(React.createElement(OperationsArchitectureExportControls, {targetRef: createRef<HTMLElement>(), context, onAudienceChange: () => {}, ...extra}));
}
describe("architecture export studio", () => {
  it("offers three distinct audience presets and both formats", () => {
    const html = render();
    for (const text of ["Investor", "Coach", "Operations", "Branded PDF", "PNG", "Assessment plan completion", "Coach feedback response"]) expect(html).toContain(text);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  });
  it("labels illustrative actuals and the branded package clearly", () => {
    expect(render()).toContain("illustrative actuals, not verified operating results");
    expect(render()).toContain("branded cover, current 3D map");
  });
  it("disables downloads while loading or if scorecard retrieval fails", () => {
    for (const extra of [{ loading: true }, { error: true }]) {
      const html = render(extra);
      expect(html.match(/disabled=""/g)).toHaveLength(2);
    }
    expect(render({error: true})).toContain("avoid reporting stale or invented metrics");
  });
});
