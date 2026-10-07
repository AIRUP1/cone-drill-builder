import { describe, expect, it } from "vitest";
import {
  connectedNodeIds,
  getOperationsNode,
  nodesForView,
  OPERATIONS_CONNECTIONS,
  OPERATIONS_NODES,
  OPERATIONS_VIEWS,
} from "./operationsArchitecture";

describe("operations architecture", () => {
  it("maps every operating layer into the command structure", () => {
    expect(new Set(OPERATIONS_NODES.map((node) => node.layer))).toEqual(new Set(["experience", "operations", "control", "foundation"]));
    expect(OPERATIONS_NODES).toHaveLength(13);
  });

  it("keeps every connection attached to known operating nodes", () => {
    const nodeIds = new Set(OPERATIONS_NODES.map((node) => node.id));
    expect(OPERATIONS_CONNECTIONS.every((connection) => nodeIds.has(connection.from) && nodeIds.has(connection.to))).toBe(true);
  });

  it("has focused lenses for operations, foundation, and feedback", () => {
    expect(OPERATIONS_VIEWS.map((view) => view.id)).toEqual(["flow", "operate", "foundation", "feedback"]);
    expect(nodesForView("foundation").every((node) => node.layer === "foundation")).toBe(true);
    expect(nodesForView("operate").every((node) => node.layer === "operations" || node.layer === "control")).toBe(true);
    expect(nodesForView("feedback").some((node) => node.id === "operations-command")).toBe(true);
  });

  it("exposes connected nodes and a safe default selection", () => {
    const commandConnections = connectedNodeIds("operations-command");
    expect(commandConnections).toContain("performance-intelligence");
    expect(commandConnections).toContain("security-reliability");
    expect(getOperationsNode("missing-node").id).toBe("demand-engine");
  });
});
