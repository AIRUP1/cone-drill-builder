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

/**
 * Subscriptions — tracks active Stripe subscriptions per user.
 * Only essential Stripe IDs are stored; status is cached for fast gating.
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId from Manus OAuth */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Stripe Customer ID */
  stripeCustomerId: varchar("stripeCustomerId", { length: 64 }),
  /** Stripe Subscription ID (null for one-time purchases) */
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 64 }),
  /** Stripe Price ID for the subscribed plan */
  stripePriceId: varchar("stripePriceId", { length: 64 }),
  /** Plan tier: free | pro | elite */
  plan: mysqlEnum("plan", ["free", "pro", "elite"]).default("free").notNull(),
  /** Cached subscription status from Stripe */
  status: mysqlEnum("status", ["active", "canceled", "past_due", "trialing", "incomplete"]).default("active").notNull(),
  /** Subscription period end timestamp (UTC ms) */
  currentPeriodEnd: bigint("currentPeriodEnd", { mode: "number" }),
  /** Video analysis credits remaining (Pro=20/mo, Elite=unlimited=-1) */
  videoCredits: int("videoCredits").default(3).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Payment history — minimal log of completed payments for the user dashboard.
 */
export const paymentHistory = mysqlTable("payment_history", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Stripe Payment Intent or Invoice ID */
  stripePaymentId: varchar("stripePaymentId", { length: 128 }).notNull(),
  /** Plan purchased */
  plan: varchar("plan", { length: 32 }).notNull(),
  /** Amount in cents */
  amountCents: int("amountCents").notNull(),
  /** Currency code e.g. usd */
  currency: varchar("currency", { length: 8 }).default("usd").notNull(),
  /** Payment status */
  status: mysqlEnum("status", ["succeeded", "failed", "refunded"]).default("succeeded").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PaymentHistory = typeof paymentHistory.$inferSelect;
export type InsertPaymentHistory = typeof paymentHistory.$inferInsert;

/**
 * Social video links — stores YouTube, TikTok, Instagram, Google Drive links
 * saved by coaches for drills. No file bytes stored here — just the URL + metadata.
 */
export const socialVideoLinks = mysqlTable("social_video_links", {
  id: int("id").autoincrement().primaryKey(),
  /** Saver's openId (nullable for anonymous) */
  saverOpenId: varchar("saverOpenId", { length: 64 }),
  /** Human-readable title */
  title: varchar("title", { length: 255 }).notNull(),
  /** Original URL as pasted by the user */
  url: text("url").notNull(),
  /** Detected platform: youtube | tiktok | instagram | google_drive | vimeo | direct | unknown */
  platform: varchar("platform", { length: 32 }).notNull().default("unknown"),
  /** Platform-specific video/post ID */
  platformVideoId: varchar("platformVideoId", { length: 256 }),
  /** Computed embed URL (null if not embeddable) */
  embedUrl: text("embedUrl"),
  /** Thumbnail URL if available */
  thumbnailUrl: text("thumbnailUrl"),
  /** Sport category e.g. Football, Basketball */
  sport: varchar("sport", { length: 64 }),
  /** Drill name or ID this video demonstrates */
  drillName: varchar("drillName", { length: 128 }),
  /** Optional coaching notes */
  notes: text("notes"),
  /** Trainer/coach name (e.g. Footwork King) */
  trainerName: varchar("trainerName", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SocialVideoLink = typeof socialVideoLinks.$inferSelect;
export type InsertSocialVideoLink = typeof socialVideoLinks.$inferInsert;