import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({list: {data: [] as Array<Record<string, unknown>>, isLoading: false, error: null as Error | null, refetch: vi.fn()}}));
vi.mock("@/lib/trpc", () => ({ trpc: {
  useUtils: () => ({architectureSnapshots: {list: {invalidate: vi.fn()}}}),
  architectureSnapshots: {
    list: {useQuery: () => state.list},
    save: {useMutation: () => ({isPending:false, mutateAsync:vi.fn()})},
    createShare: {useMutation: () => ({isPending:false, mutateAsync:vi.fn()})},
    revokeShare: {useMutation: () => ({isPending:false, mutateAsync:vi.fn()})},
    delete: {useMutation: () => ({isPending:false, mutateAsync:vi.fn()})},
  },
}}));
import ArchitectureSnapshotLibrary from "@/components/ArchitectureSnapshotLibrary";
function render() { return renderToStaticMarkup(React.createElement(ArchitectureSnapshotLibrary, {view: "flow", selectedNodeId: "operations-command", audience: "investor"})); }
beforeEach(() => {state.list.data=[];state.list.isLoading=false;state.list.error=null;});
describe("snapshot library UI", () => {
  it("makes privacy, immutable scorecards, and link expiration explicit", () => {
    const html=render();
    for(const text of ["private by default", "scorecard stays frozen", "anyone with the link", "invalidates the previous one", "Downloaded files cannot be recalled", "Save named snapshot"]) expect(html).toContain(text);
    expect(html.toLowerCase()).toContain('maxlength="100"');
    for(const days of [1,7,30]) expect(html).toContain(`value="${days}"`);
  });
  it("shows saved snapshot metadata with private and revoke controls", () => {
    state.list.data=[{id:"00000000-0000-4000-8000-000000000001",name:"Coach review",createdAt:1794888000000,audience:"coach",view:"flow",selectedNodeId:"coach-team",shared:false,shareExpiresAt:null}];
    let html=render(); expect(html).toContain("Coach review"); expect(html).toContain("Private · no active share link"); expect(html).toContain("Create share link"); expect(html).not.toContain(">Revoke<");
    state.list.data[0].shared=true;state.list.data[0].shareExpiresAt=1795492800000;
    html=render(); expect(html).toContain("Replace link"); expect(html).toContain(">Revoke<");
  });
  it("renders loading and retry states instead of reporting missing snapshots as success", () => {
    state.list.isLoading=true; expect(render()).toContain("Loading saved snapshots");
    state.list.isLoading=false; state.list.error=new Error("offline"); expect(render()).toContain("Snapshots could not be loaded"); expect(render()).toContain("Retry");
  });
});
