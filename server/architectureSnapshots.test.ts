import { createHash } from "node:crypto";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";
import { SQL } from "drizzle-orm";
import { createDefaultPlatformPerformance, getInvestorHighlights, getInvestorKpiTrends } from "@shared/platformBlueprint";
import { OPERATIONS_NODES } from "../client/src/lib/operationsArchitecture";
import type { ArchitectureSnapshot } from "../drizzle/schema";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({ getDb: vi.fn(), dashboard: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./platformBlueprintRouter", () => ({ loadBlueprintDashboard: mocks.dashboard }));
import { architectureSnapshotsRouter } from "./architectureSnapshotsRouter";

const NOW = 1_800_000_000_000;
const DAY = 24 * 60 * 60 * 1000;
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";
const validSave = { name: "Quarterly operating plan", view: "flow" as const, selectedNodeId: "athlete-success", audience: "investor" as const };
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

function context(role: "admin" | "user" | null = "admin", openId = "admin-one"): TrpcContext {
  return {
    user: role ? {
      id: 1, openId, name: "Snapshot tester", email: "test@example.com", loginMethod: "manus",
      googleId: null, avatarUrl: null, role,
      createdAt: new Date(NOW), updatedAt: new Date(NOW), lastSignedIn: new Date(NOW),
    } : null,
    req: {} as TrpcContext["req"], res: {setHeader: vi.fn()} as unknown as TrpcContext["res"],
  };
}
const caller = (role: "admin" | "user" | null = "admin", openId?: string) => architectureSnapshotsRouter.createCaller(context(role, openId));

// Exercise real Drizzle predicates/projections against isolated memory, never a live connection.
function memoryDb() {
  const rows: ArchitectureSnapshot[] = [];
  const dialect = new MySqlDialect();
  const selects: Array<Record<string, unknown>> = [];
  function matching(predicate?: SQL) {
    if (!predicate) return rows;
    const { sql: query, params } = dialect.sqlToQuery(predicate);
    if (query.includes("`shareTokenHash`")) {
      return rows.filter((row) => row.shareTokenHash === params[0] && row.shareExpiresAt !== null && row.shareExpiresAt > Number(params[1]));
    }
    if (query.includes("`id`")) return rows.filter((row) => row.id === params[0]);
    throw new Error(`Unexpected test predicate: ${query}`);
  }
  function project(row: ArchitectureSnapshot, selection: Record<string, unknown>) {
    return Object.fromEntries(Object.entries(selection).map(([key, value]) => {
      if (value instanceof SQL) {
        const query = dialect.sqlToQuery(value);
        if (key === "shared") return [key, row.shareTokenHash !== null && row.shareExpiresAt !== null && row.shareExpiresAt > Number(query.params[0]) ? 1 : 0];
        return [key, row.payload[key as "audience" | "view" | "selectedNodeId"]];
      }
      return [key, structuredClone(row[(value as { name: keyof ArchitectureSnapshot }).name])];
    }));
  }
  const db = {
    select: vi.fn((selection: Record<string, unknown>) => {
      selects.push(selection);
      let predicate: SQL | undefined;
      let limit = Infinity;
      let offset = 0;
      let ordered = false;
      const builder = {
        from: vi.fn(() => builder),
        where: vi.fn((value: SQL) => { predicate = value; return builder; }),
        orderBy: vi.fn(() => { ordered = true; return builder; }),
        limit: vi.fn((value: number) => { limit = value; return builder; }),
        offset: vi.fn((value: number) => { offset = value; return builder; }),
        then: (resolve: (value: unknown) => unknown, reject?: (error: unknown) => unknown) => {
          let selected = [...matching(predicate)];
          if (ordered) selected.sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
          return Promise.resolve(selected.slice(offset, offset + limit).map((row) => project(row, selection))).then(resolve, reject);
        },
      };
      return builder;
    }),
    insert: vi.fn(() => ({ values: vi.fn(async (row: ArchitectureSnapshot) => { rows.push(structuredClone(row)); }) })),
    update: vi.fn(() => ({ set: vi.fn((changes: Partial<ArchitectureSnapshot>) => ({
      where: vi.fn(async (predicate: SQL) => {
        const selected = matching(predicate);
        selected.forEach((row) => Object.assign(row, structuredClone(changes)));
        return [{ affectedRows: selected.length }];
      }),
    })) })),
    delete: vi.fn(() => ({ where: vi.fn(async (predicate: SQL) => {
      const selected = matching(predicate);
      selected.forEach((row) => rows.splice(rows.indexOf(row), 1));
      return [{ affectedRows: selected.length }];
    }) })),
  };
  return { db, rows, selects };
}

let memory: ReturnType<typeof memoryDb>;
let dashboard: {
  stages: ReturnType<typeof createDefaultPlatformPerformance>;
  investorHighlights: ReturnType<typeof getInvestorHighlights>;
  investorTrends: ReturnType<typeof getInvestorKpiTrends>;
  dataMode: "planning" | "configured";
  updatedAt: Date | null;
};
beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  memory = memoryDb();
  mocks.getDb.mockResolvedValue(memory.db);
  const stages = structuredClone(createDefaultPlatformPerformance());
  dashboard = { stages, investorHighlights: getInvestorHighlights(stages), investorTrends: getInvestorKpiTrends(stages, []), dataMode: "configured", updatedAt: new Date(NOW - 5000) };
  mocks.dashboard.mockResolvedValue(dashboard);
});
afterEach(() => { vi.restoreAllMocks(); });

describe("architecture snapshot access control", () => {
  it("marks private and shared snapshot responses no-store and no-index", async () => {
    const adminContext = context();
    const admin = architectureSnapshotsRouter.createCaller(adminContext);
    const {id} = await admin.save(validSave);
    const {token} = await admin.createShare({id, days: 1});
    const publicContext = context(null);
    await architectureSnapshotsRouter.createCaller(publicContext).getShared({token});
    for (const ctx of [adminContext, publicContext]) {
      expect(ctx.res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
      expect(ctx.res.setHeader).toHaveBeenCalledWith("X-Robots-Tag", "noindex, nofollow");
    }
  });

  it.each([null, "user"] as const)("denies every private operation for role %s before accessing the database", async (role) => {
    const denied = caller(role);
    const operations = [
      () => denied.save(validSave), () => denied.list({}), () => denied.getPrivate({ id: UNKNOWN_ID }),
      () => denied.delete({ id: UNKNOWN_ID }), () => denied.createShare({ id: UNKNOWN_ID, days: 1 }),
      () => denied.revokeShare({ id: UNKNOWN_ID }),
    ];
    for (const operation of operations) await expect(operation()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(mocks.getDb).not.toHaveBeenCalled();
    expect(mocks.dashboard).not.toHaveBeenCalled();
  });

  it("allows another admin to globally list, read, share, revoke, and delete", async () => {
    const { id } = await caller().save(validSave);
    const other = caller("admin", "admin-two");
    expect(await other.list({})).toHaveLength(1);
    expect((await other.getPrivate({ id })).name).toBe(validSave.name);
    const share = await other.createShare({ id, days: 7 });
    expect((await caller(null).getShared({ token: share.token })).id).toBe(id);
    expect(await other.revokeShare({ id })).toEqual({ success: true });
    expect(await other.delete({ id })).toEqual({ success: true });
    expect(memory.rows).toHaveLength(0);
  });
});

describe("architecture snapshot validation and persistence", () => {
  it.each(["", "   ", "x".repeat(101)])("rejects invalid name %j", async (name) => {
    await expect(caller().save({ ...validSave, name })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(memory.rows).toHaveLength(0);
  });

  it("accepts a trimmed 100-character name and every canonical node", async () => {
    for (const node of OPERATIONS_NODES) await caller().save({ ...validSave, selectedNodeId: node.id, name: `  ${"x".repeat(100)}  ` });
    expect(memory.rows).toHaveLength(OPERATIONS_NODES.length);
    expect(memory.rows.every((row) => row.name === "x".repeat(100))).toBe(true);
  });

  it.each([
    { selectedNodeId: "unknown-node" }, { selectedNodeId: "" }, { view: "pods" }, { audience: "athlete" },
    { stages: [] }, { payload: { version: 1 } }, { createdAt: 123 }, { origin: "https://malicious.example" },
  ])("rejects invalid state and client-injected frozen fields %j", async (override) => {
    await expect(caller().save({ ...validSave, ...override } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.dashboard).not.toHaveBeenCalled();
  });

  it("persists a named snapshot with server-controlled UUID and UTC milliseconds", async () => {
    const result = await caller().save({ ...validSave, name: "  Investor briefing  ", view: "operate" });
    expect(Object.keys(result)).toEqual(["id"]);
    expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(memory.rows[0]).toMatchObject({
      id: result.id, name: "Investor briefing", ownerOpenId: "admin-one", createdAt: NOW,
      shareTokenHash: null, shareExpiresAt: null,
      payload: { version: 1, view: "operate", selectedNodeId: "athlete-success", audience: "investor", dataMode: "configured", scorecardUpdatedAt: NOW - 5000 },
    });
    expect(memory.rows[0].payload.stages).toEqual(dashboard.stages);
  });

  it("freezes the full scorecard and never reloads it on private/public reads or sharing", async () => {
    const originalStages = structuredClone(dashboard.stages);
    const { id } = await caller().save(validSave);
    dashboard.stages[0].title = "Changed after save";
    dashboard.stages[0].kpiTargets[0].actualValue = 999;
    dashboard.dataMode = "planning";
    dashboard.updatedAt = null;
    const share = await caller().createShare({ id, days: 1 });
    const privateSnapshot = await caller().getPrivate({ id });
    const publicSnapshot = await caller(null).getShared({ token: share.token });
    expect(privateSnapshot.payload.stages).toEqual(originalStages);
    expect(publicSnapshot.payload).toEqual(privateSnapshot.payload);
    expect(publicSnapshot.payload.dataMode).toBe("configured");
    expect(publicSnapshot.payload.scorecardUpdatedAt).toBe(NOW - 5000);
    expect(mocks.dashboard).toHaveBeenCalledTimes(1);
    expect(Object.keys(publicSnapshot).sort()).toEqual(["id", "name", "createdAt", "audience", "view", "selectedNodeId", "shareExpiresAt", "shared", "payload"].sort());
    expect(JSON.stringify(publicSnapshot)).not.toContain("admin-one");
    expect(publicSnapshot).not.toHaveProperty("shareTokenHash");
    expect(publicSnapshot).not.toHaveProperty("token");
  });

  it("stores null freshness for the planning baseline", async () => {
    dashboard.dataMode = "planning";
    dashboard.updatedAt = null;
    const { id } = await caller().save(validSave);
    expect((await caller().getPrivate({ id })).payload).toMatchObject({ dataMode: "planning", scorecardUpdatedAt: null });
  });

  it("returns only metadata in bounded, stable newest-first pages", async () => {
    const first = await caller().save(validSave);
    vi.mocked(Date.now).mockReturnValue(NOW + 1);
    const second = await caller().save({ ...validSave, name: "Newest" });
    await caller().createShare({ id: second.id, days: 1 });
    expect((await caller().list({ limit: 1, offset: 0 }))[0]).toMatchObject({ id: second.id, shared: true });
    const older = await caller().list({ limit: 1, offset: 1 });
    expect(older).toEqual([{ id: first.id, name: validSave.name, createdAt: NOW, audience: "investor", view: "flow", selectedNodeId: validSave.selectedNodeId, shareExpiresAt: null, shared: false }]);
    expect(await caller().list()).toHaveLength(2);
    expect(await caller().list({ offset: 100 })).toEqual([]);
    for (const selection of memory.selects) expect(selection).not.toHaveProperty("payload");
    const defaultQuery = memory.db.select.mock.results.at(-2)?.value;
    expect(defaultQuery.limit).toHaveBeenCalledWith(50);
  });

  it.each([{ limit: 0 }, { limit: 101 }, { limit: 1.5 }, { offset: -1 }, { offset: 100001 }])("rejects out-of-bounds pagination %j", async (input) => {
    await expect(caller().list(input)).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("fails explicitly when persistence is unavailable", async () => {
    mocks.getDb.mockResolvedValue(null);
    await expect(caller().save(validSave)).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    expect(mocks.dashboard).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND for missing private records and mutations", async () => {
    await expect(caller().getPrivate({ id: UNKNOWN_ID })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(caller().delete({ id: UNKNOWN_ID })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(caller().createShare({ id: UNKNOWN_ID, days: 1 })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(caller().revokeShare({ id: UNKNOWN_ID })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

describe("architecture snapshot public sharing", () => {
  it.each([1, 7, 30] as const)("issues a 256-bit share token stored only as SHA-256 for %s days", async (days) => {
    const { id } = await caller().save(validSave);
    const result = await caller().createShare({ id, days });
    expect(Object.keys(result).sort()).toEqual(["expiresAt", "token"]);
    expect(result.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(result.token, "base64url")).toHaveLength(32);
    expect(result.expiresAt).toBe(NOW + days * DAY);
    expect(memory.rows[0].shareTokenHash).toBe(hash(result.token));
    expect(memory.rows[0].shareTokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(memory.rows)).not.toContain(result.token);
    expect((await caller(null).getShared({ token: result.token })).shared).toBe(true);
  });

  it.each([0, 2, 14, 31, 1.5, "7"])("rejects unsupported expiration %j", async (days) => {
    await expect(caller().createShare({ id: UNKNOWN_ID, days } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("rotates tokens without changing the immutable name, creation time, or payload", async () => {
    const { id } = await caller().save(validSave);
    const before = structuredClone(memory.rows[0]);
    const first = await caller().createShare({ id, days: 1 });
    const second = await caller().createShare({ id, days: 30 });
    expect(second.token).not.toBe(first.token);
    await expect(caller(null).getShared({ token: first.token })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect((await caller(null).getShared({ token: second.token })).id).toBe(id);
    expect(memory.rows[0].name).toBe(before.name);
    expect(memory.rows[0].createdAt).toBe(before.createdAt);
    expect(memory.rows[0].payload).toEqual(before.payload);
  });

  it("makes expired, revoked, deleted, and unknown tokens uniformly NOT_FOUND", async () => {
    const { id } = await caller().save(validSave);
    const share = await caller().createShare({ id, days: 1 });
    vi.mocked(Date.now).mockReturnValue(share.expiresAt - 1);
    expect((await caller(null).getShared({ token: share.token })).id).toBe(id);
    vi.mocked(Date.now).mockReturnValue(share.expiresAt);
    await expect(caller(null).getShared({ token: share.token })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect((await caller().list({}))[0].shared).toBe(false);
    vi.mocked(Date.now).mockReturnValue(NOW);
    await caller().revokeShare({ id });
    expect(memory.rows[0]).toMatchObject({ shareTokenHash: null, shareExpiresAt: null });
    await expect(caller(null).getShared({ token: share.token })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await caller().revokeShare({ id })).toEqual({ success: true });
    await expect(caller(null).getShared({ token: "unknown-token" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    const renewed = await caller().createShare({ id, days: 1 });
    await caller().delete({ id });
    await expect(caller(null).getShared({ token: renewed.token })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("does not accept origins or construct backend links", async () => {
    await expect(caller().createShare({ id: UNKNOWN_ID, days: 7, origin: "https://example.com" } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
