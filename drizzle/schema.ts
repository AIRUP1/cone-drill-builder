import { bigint, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// TODO: Add your tables here

/**
 * Training video uploads — stores S3 metadata for each uploaded video.
 * File bytes live in S3; this table holds the reference and coaching metadata.
 */
export const videoUploads = mysqlTable("video_uploads", {
  id: int("id").autoincrement().primaryKey(),
  /** Uploader's openId (nullable for anonymous uploads) */
  uploaderOpenId: varchar("uploaderOpenId", { length: 64 }),
  /** Human-readable title given by the uploader */
  title: varchar("title", { length: 255 }).notNull(),
  /** S3 object key for the video file */
  s3Key: varchar("s3Key", { length: 512 }).notNull(),
  /** Public CDN URL for the video */
  videoUrl: text("videoUrl").notNull(),
  /** S3 key for the thumbnail image (optional) */
  thumbnailKey: varchar("thumbnailKey", { length: 512 }),
  /** Public CDN URL for the thumbnail */
  thumbnailUrl: text("thumbnailUrl"),
  /** Sport category e.g. Football, Soccer */
  sport: varchar("sport", { length: 64 }),
  /** Drill name or ID this video demonstrates */
  drillName: varchar("drillName", { length: 128 }),
  /** Optional coaching notes */
  notes: text("notes"),
  /** Video duration in seconds */
  durationSeconds: int("durationSeconds"),
  /** File size in bytes */
  fileSizeBytes: bigint("fileSizeBytes", { mode: "number" }),
  /** MIME type e.g. video/mp4 */
  mimeType: varchar("mimeType", { length: 64 }),
  /** Processing status */
  status: mysqlEnum("status", ["uploading", "ready", "error"]).default("uploading").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VideoUpload = typeof videoUploads.$inferSelect;
export type InsertVideoUpload = typeof videoUploads.$inferInsert;