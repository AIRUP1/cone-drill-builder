/**
 * Documents Router -- file/document management for coaches.
 * Handles upload (multipart via express), list, get, update, delete.
 */
import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { documents, type Document } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { storagePut } from "./storage";
import { assertSafeUpload } from "./securityGuardrails";

// -- helpers ------------------------------------------------------------------

function randomSuffix() {
  return Math.random().toString(36).slice(2, 8);
}

function mimeToCategory(mime: string): "playbook" | "drill_sheet" | "training_plan" | "scouting_report" | "technique_guide" | "image" | "other" {
  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf") return "other"; // caller can override
  return "other";
}

// -- query helpers -------------------------------------------------------------

async function listDocuments(opts: {
  uploaderOpenId?: string;
  requesterOpenId?: string;
  category?: string;
  sport?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<Document[]> {
  const { uploaderOpenId, requesterOpenId, category, sport, search, limit = 50, offset = 0 } = opts;
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(documents)
    .orderBy(desc(documents.createdAt))
    .limit(limit)
    .offset(offset);

  return rows.filter((row: Document) => {
    if (uploaderOpenId && row.uploaderOpenId !== uploaderOpenId) return false;
    if (!uploaderOpenId && row.isPublic !== 1 && row.uploaderOpenId !== requesterOpenId) return false;
    if (category && row.category !== category) return false;
    if (sport && row.sport !== sport) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        row.title.toLowerCase().includes(q) ||
        (row.description ?? "").toLowerCase().includes(q) ||
        (row.tags ?? "").toLowerCase().includes(q) ||
        (row.sourceName ?? "").toLowerCase().includes(q) ||
        (row.organization ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });
}

// -- router --------------------------------------------------------------------

export const documentsRouter = router({
  /** List all public documents (optionally filtered) */
  list: publicProcedure
    .input(z.object({
      category: z.string().optional(),
      sport: z.string().optional(),
      search: z.string().optional(),
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    }).optional())
    .query(async ({ input, ctx }) => {
      return listDocuments({
        requesterOpenId: ctx.user?.openId,
        category: input?.category,
        sport: input?.sport,
        search: input?.search,
        limit: input?.limit,
        offset: input?.offset,
      });
    }),

  /** List documents uploaded by the current user */
  myDocuments: protectedProcedure
    .input(z.object({
      category: z.string().optional(),
      sport: z.string().optional(),
      search: z.string().optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      return listDocuments({
        uploaderOpenId: ctx.user.openId,
        category: input?.category,
        sport: input?.sport,
        search: input?.search,
      });
    }),

  /** Get a single document by ID */
  get: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const [doc] = await db.select().from(documents).where(eq(documents.id, input.id));
      if (!doc) throw new Error("Document not found");
      if (doc.isPublic !== 1 && doc.uploaderOpenId !== ctx.user?.openId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This document is private." });
      }
      return doc;
    }),

  /** Upload a document -- accepts base64-encoded file data */
  upload: protectedProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      description: z.string().optional(),
      /** Base64-encoded file content */
      fileBase64: z.string(),
      originalFilename: z.string().min(1).max(255),
      mimeType: z.string().min(1).max(128),
      fileSizeBytes: z.number().optional(),
      category: z.enum(["playbook", "drill_sheet", "training_plan", "scouting_report", "technique_guide", "image", "other"]).default("other"),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      positionGroup: z.string().optional(),
      sourceName: z.string().optional(),
      organization: z.string().optional(),
      tags: z.string().optional(),
      isPublic: z.boolean().default(true),
    }))
    .mutation(async ({ input, ctx }) => {
      const safeUpload = assertSafeUpload({
        base64: input.fileBase64,
        originalFilename: input.originalFilename,
        mimeType: input.mimeType,
        kind: "document",
      });
      const safeName = safeUpload.filename;
      const s3Key = `documents/${Date.now()}-${randomSuffix()}-${safeName}`;

      // Upload to S3
      const { key, url } = await storagePut(s3Key, safeUpload.buffer, safeUpload.mimeType);

      // Insert DB record
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const [inserted] = await db.insert(documents).values({
        uploaderOpenId: ctx.user.openId,
        title: input.title,
        description: input.description ?? null,
        s3Key: key,
        fileUrl: url,
        originalFilename: safeName,
        mimeType: safeUpload.mimeType,
        fileSizeBytes: safeUpload.sizeBytes,
        category: input.category,
        sport: input.sport ?? null,
        drillName: input.drillName ?? null,
        positionGroup: input.positionGroup ?? null,
        sourceName: input.sourceName ?? null,
        organization: input.organization ?? null,
        tags: input.tags ?? null,
        isPublic: input.isPublic ? 1 : 0,
      }).$returningId();

      const [doc] = await db.select().from(documents).where(eq(documents.id, inserted.id));
      return doc!;
    }),

  /** Update document metadata */
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).max(255).optional(),
      description: z.string().optional(),
      category: z.enum(["playbook", "drill_sheet", "training_plan", "scouting_report", "technique_guide", "image", "other"]).optional(),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      positionGroup: z.string().optional(),
      sourceName: z.string().optional(),
      organization: z.string().optional(),
      tags: z.string().optional(),
      isPublic: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const { id, isPublic, ...rest } = input;
      const [existing] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Document not found" });
      if (existing.uploaderOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the uploader or an administrator can edit this document." });
      }
      const updateData: Record<string, unknown> = { ...rest };
      if (isPublic !== undefined) updateData.isPublic = isPublic ? 1 : 0;
      await db.update(documents).set(updateData).where(eq(documents.id, id));
      const [doc] = await db.select().from(documents).where(eq(documents.id, id));
      return doc!;
    }),

  /** Delete a document */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const [existing] = await db.select().from(documents).where(eq(documents.id, input.id)).limit(1);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Document not found" });
      if (existing.uploaderOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the uploader or an administrator can delete this document." });
      }
      await db.delete(documents).where(eq(documents.id, input.id));
      return { success: true };
    }),

  /** Get document stats */
  stats: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return { total: 0, byCategory: {}, bySport: {}, totalSizeBytes: 0 };
    const all = await db.select().from(documents);
    const byCategory: Record<string, number> = {};
    const bySport: Record<string, number> = {};
    for (const doc of all) {
      byCategory[doc.category] = (byCategory[doc.category] ?? 0) + 1;
      if (doc.sport) bySport[doc.sport] = (bySport[doc.sport] ?? 0) + 1;
    }
    return {
      total: all.length,
      byCategory,
      bySport,
      totalSizeBytes: all.reduce((s: number, d: Document) => s + (d.fileSizeBytes ?? 0), 0),
    };
  }),
});
