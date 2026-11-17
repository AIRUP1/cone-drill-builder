import { createHash, randomBytes, randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { OPERATIONS_NODES } from "../client/src/lib/operationsArchitecture";
import { architectureSnapshots, type ArchitectureSnapshotPayload } from "../drizzle/schema";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { loadBlueprintDashboard } from "./platformBlueprintRouter";

export type { ArchitectureSnapshotPayload } from "../drizzle/schema";

const nodeIds = new Set(OPERATIONS_NODES.map((node) => node.id));
export const architectureSnapshotStateSchema = z.object({
  view: z.enum(["flow", "operate", "foundation", "feedback"]),
  selectedNodeId: z.string().max(100).refine((id) => nodeIds.has(id), "Unknown operations architecture node"),
  audience: z.enum(["investor", "coach", "operations"]),
}).strict();
export const architectureSnapshotSaveSchema = architectureSnapshotStateSchema.extend({
  name: z.string().trim().min(1).max(100),
}).strict();
const idSchema = z.object({ id: z.string().uuid() }).strict();
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const notFound = () => new TRPCError({ code: "NOT_FOUND", message: "Architecture snapshot not found" });

const snapshotAdminProcedure = adminProcedure.use(({ ctx, next }) => {
  ctx.res.setHeader("Cache-Control", "private, no-store");
  ctx.res.setHeader("X-Robots-Tag", "noindex, nofollow");
  return next();
});
const snapshotPublicProcedure = publicProcedure.use(({ ctx, next }) => {
  ctx.res.setHeader("Cache-Control", "private, no-store");
  ctx.res.setHeader("X-Robots-Tag", "noindex, nofollow");
  return next();
});

async function requireDb() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
  return db;
}

// Compute live sharing status without ever selecting or returning the token hash.
function sharedExpression(now: number) {
  return sql<number>`CASE WHEN ${architectureSnapshots.shareTokenHash} IS NOT NULL AND ${architectureSnapshots.shareExpiresAt} > ${now} THEN 1 ELSE 0 END`;
}
function snapshotColumns(now: number) {
  return {
    id: architectureSnapshots.id,
    name: architectureSnapshots.name,
    createdAt: architectureSnapshots.createdAt,
    payload: architectureSnapshots.payload,
    shareExpiresAt: architectureSnapshots.shareExpiresAt,
    shared: sharedExpression(now),
  };
}
function snapshotResponse(row: {
  id: string; name: string; createdAt: number; payload: ArchitectureSnapshotPayload;
  shareExpiresAt: number | null; shared: number;
}) {
  return {
    id: row.id, name: row.name, createdAt: row.createdAt,
    audience: row.payload.audience, view: row.payload.view, selectedNodeId: row.payload.selectedNodeId,
    shareExpiresAt: row.shareExpiresAt, shared: Number(row.shared) === 1, payload: row.payload,
  };
}

export const architectureSnapshotsRouter = router({
  save: snapshotAdminProcedure.input(architectureSnapshotSaveSchema).mutation(async ({ ctx, input }) => {
    const db = await requireDb();
    const dashboard = await loadBlueprintDashboard();
    const id = randomUUID();
    // Deep-copy the server scorecard: subsequent KPI edits must never change this record.
    const payload: ArchitectureSnapshotPayload = {
      version: 1,
      view: input.view,
      selectedNodeId: input.selectedNodeId,
      audience: input.audience,
      stages: structuredClone(dashboard.stages),
      dataMode: dashboard.dataMode,
      scorecardUpdatedAt: dashboard.updatedAt?.getTime() ?? null,
    };
    await db.insert(architectureSnapshots).values({
      id, name: input.name, ownerOpenId: ctx.user.openId, payload, createdAt: Date.now(),
      shareTokenHash: null, shareExpiresAt: null,
    });
    return { id };
  }),

  list: snapshotAdminProcedure.input(z.object({
    limit: z.number().int().min(1).max(100).default(50),
    offset: z.number().int().min(0).max(100_000).default(0),
  }).strict().default({ limit: 50, offset: 0 })).query(async ({ input }) => {
    const db = await requireDb();
    const rows = await db.select({
      id: architectureSnapshots.id,
      name: architectureSnapshots.name,
      createdAt: architectureSnapshots.createdAt,
      audience: sql<ArchitectureSnapshotPayload["audience"]>`JSON_UNQUOTE(JSON_EXTRACT(${architectureSnapshots.payload}, '$.audience'))`,
      view: sql<ArchitectureSnapshotPayload["view"]>`JSON_UNQUOTE(JSON_EXTRACT(${architectureSnapshots.payload}, '$.view'))`,
      selectedNodeId: sql<string>`JSON_UNQUOTE(JSON_EXTRACT(${architectureSnapshots.payload}, '$.selectedNodeId'))`,
      shareExpiresAt: architectureSnapshots.shareExpiresAt,
      shared: sharedExpression(Date.now()),
    }).from(architectureSnapshots)
      .orderBy(desc(architectureSnapshots.createdAt), desc(architectureSnapshots.id))
      .limit(input.limit).offset(input.offset);
    return rows.map((row) => ({ ...row, shared: Number(row.shared) === 1 }));
  }),

  getPrivate: snapshotAdminProcedure.input(idSchema).query(async ({ input }) => {
    const db = await requireDb();
    const [row] = await db.select(snapshotColumns(Date.now())).from(architectureSnapshots)
      .where(eq(architectureSnapshots.id, input.id)).limit(1);
    if (!row) throw notFound();
    return snapshotResponse(row);
  }),

  delete: snapshotAdminProcedure.input(idSchema).mutation(async ({ input }) => {
    const db = await requireDb();
    const [result] = await db.delete(architectureSnapshots).where(eq(architectureSnapshots.id, input.id));
    if (!result.affectedRows) throw notFound();
    return { success: true } as const;
  }),

  createShare: snapshotAdminProcedure.input(idSchema.extend({
    days: z.union([z.literal(1), z.literal(7), z.literal(30)]),
  }).strict()).mutation(async ({ input }) => {
    const db = await requireDb();
    const token = randomBytes(32).toString("base64url");
    const expiresAt = Date.now() + input.days * 24 * 60 * 60 * 1000;
    // Creating another share rotates the token, invalidating all previously issued links.
    const [result] = await db.update(architectureSnapshots).set({
      shareTokenHash: hashToken(token), shareExpiresAt: expiresAt,
    }).where(eq(architectureSnapshots.id, input.id));
    if (!result.affectedRows) throw notFound();
    return { token, expiresAt };
  }),

  revokeShare: snapshotAdminProcedure.input(idSchema).mutation(async ({ input }) => {
    const db = await requireDb();
    const [row] = await db.select({ id: architectureSnapshots.id }).from(architectureSnapshots)
      .where(eq(architectureSnapshots.id, input.id)).limit(1);
    if (!row) throw notFound();
    await db.update(architectureSnapshots).set({ shareTokenHash: null, shareExpiresAt: null })
      .where(eq(architectureSnapshots.id, input.id));
    return { success: true } as const;
  }),

  getShared: snapshotPublicProcedure.input(z.object({ token: z.string().min(1).max(256) }).strict())
    .query(async ({ input }) => {
      const db = await requireDb();
      const now = Date.now();
      const [row] = await db.select(snapshotColumns(now)).from(architectureSnapshots).where(and(
        eq(architectureSnapshots.shareTokenHash, hashToken(input.token)),
        gt(architectureSnapshots.shareExpiresAt, now),
      )).limit(1);
      if (!row) throw notFound();
      return snapshotResponse(row);
    }),
});
