import { and, desc, eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  assessmentTeamMembers,
  assessmentTeams,
  drillClipFeedback,
  drillClips,
  drillClipShares,
  sportsNewsletterIssues,
  users,
} from "../drizzle/schema";
import { getDb } from "./db";
import { storagePut } from "./storage";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

export const NEWSLETTER_SECTION_IDS = ["high_school", "college", "pro"] as const;
export type NewsletterSectionId = typeof NEWSLETTER_SECTION_IDS[number];

const liveBriefSchema = z.object({
  section: z.enum(NEWSLETTER_SECTION_IDS),
  title: z.string().min(1).max(300),
  url: z.string().url(),
  source: z.string().min(1).max(160),
  publishedAt: z.string().max(80),
});

const clipInputSchema = z.object({
  title: z.string().min(1).max(255),
  drillName: z.string().min(1).max(128),
  sport: z.string().min(1).max(64).default("Football"),
  fileBase64: z.string().min(1),
  aspectRatio: z.enum(["landscape", "portrait"]),
  cameraPreset: z.string().max(32).optional(),
  teamName: z.string().max(128).optional(),
  jerseyNumber: z.string().max(8).optional(),
  durationSeconds: z.number().int().positive().max(120).optional(),
});

const MAX_CLIP_BYTES = 30 * 1024 * 1024;

type LiveBrief = z.infer<typeof liveBriefSchema>;

const LIVE_NEWS_QUERIES: Array<{ section: NewsletterSectionId; query: string }> = [
  { section: "high_school", query: "high school sports" },
  { section: "college", query: "college sports" },
  { section: "pro", query: "professional sports" },
];

function cleanRssText(value: string | undefined) {
  return (value ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function rssValue(item: string, tag: string) {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return cleanRssText(match?.[1]);
}

export function parseGoogleNewsRss(xml: string, section: NewsletterSectionId): LiveBrief[] {
  const itemBlocks = xml.match(/<item>([\s\S]*?)<\/item>/gi) ?? [];
  return itemBlocks.flatMap((item) => {
    const title = rssValue(item, "title");
    const url = rssValue(item, "link");
    const source = rssValue(item, "source") || "Sports Desk";
    const publishedAt = rssValue(item, "pubDate");
    if (!title || !url || !/^https?:\/\//i.test(url)) return [];
    return [{ section, title, url, source, publishedAt }];
  }).slice(0, 6);
}

async function fetchLiveSection(section: NewsletterSectionId, query: string): Promise<LiveBrief[]> {
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", `${query} when:7d`);
  url.searchParams.set("hl", "en-US");
  url.searchParams.set("gl", "US");
  url.searchParams.set("ceid", "US:en");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return [];
    return parseGoogleNewsRss(await response.text(), section);
  } catch {
    return [];
  }
}

export function canCoachGiveFeedback(args: { isCoach: boolean; sharePermission: "view" | "comment" | null }) {
  return args.isCoach && args.sharePermission === "comment";
}

async function getMembership(teamId: number, userOpenId: string) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
  const [membership] = await db.select().from(assessmentTeamMembers).where(and(
    eq(assessmentTeamMembers.teamId, teamId),
    eq(assessmentTeamMembers.userOpenId, userOpenId),
  )).limit(1);
  return membership ?? null;
}

async function assertClipOwner(clipId: number, userOpenId: string) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
  const [clip] = await db.select().from(drillClips).where(eq(drillClips.id, clipId)).limit(1);
  if (!clip) throw new TRPCError({ code: "NOT_FOUND", message: "Clip not found" });
  if (clip.ownerOpenId !== userOpenId) throw new TRPCError({ code: "FORBIDDEN", message: "Only the clip owner can manage this clip" });
  return clip;
}

export const sportsDeskRouter = router({
  /** Current, on-demand section feeds for the in-product Sports Desk. */
  liveBrief: publicProcedure.query(async () => {
    const sections = await Promise.all(LIVE_NEWS_QUERIES.map(async ({ section, query }) => ({
      section,
      stories: await fetchLiveSection(section, query),
    })));
    return { generatedAt: new Date().toISOString(), sections };
  }),

  /** Keeps an athlete or coach's selected edition available after the live feed changes. */
  saveIssue: protectedProcedure
    .input(z.object({
      title: z.string().min(3).max(255),
      sections: z.array(z.object({
        section: z.enum(NEWSLETTER_SECTION_IDS),
        stories: z.array(liveBriefSchema).max(8),
      })).min(1).max(4),
      texasSpotlight: z.array(z.object({ name: z.string().max(128), url: z.string().url(), note: z.string().max(320) })).max(8),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [created] = await db.insert(sportsNewsletterIssues).values({
        ownerOpenId: ctx.user.openId,
        title: input.title.trim(),
        editionJson: JSON.stringify({ sections: input.sections, texasSpotlight: input.texasSpotlight }),
      }).$returningId();
      return { id: created.id };
    }),

  listSavedIssues: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    const issues = await db.select().from(sportsNewsletterIssues)
      .where(eq(sportsNewsletterIssues.ownerOpenId, ctx.user.openId))
      .orderBy(desc(sportsNewsletterIssues.createdAt)).limit(30);
    return issues.map((issue) => ({
      ...issue,
      edition: (() => { try { return JSON.parse(issue.editionJson); } catch { return null; } })(),
    }));
  }),

  /** Stores a browser-recorded WebM drill clip in project storage under the authenticated athlete. */
  saveClip: protectedProcedure.input(clipInputSchema).mutation(async ({ ctx, input }) => {
    const buffer = Buffer.from(input.fileBase64, "base64");
    if (buffer.byteLength > MAX_CLIP_BYTES) {
      throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Clip exceeds the 30MB gallery limit" });
    }
    const key = `drill-clips/${ctx.user.openId}/${Date.now()}-${nanoid(8)}.webm`;
    const stored = await storagePut(key, buffer, "video/webm");
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    const [created] = await db.insert(drillClips).values({
      ownerOpenId: ctx.user.openId,
      title: input.title.trim(),
      drillName: input.drillName.trim(),
      sport: input.sport.trim(),
      videoS3Key: stored.key,
      videoUrl: stored.url,
      aspectRatio: input.aspectRatio,
      cameraPreset: input.cameraPreset ?? null,
      teamName: input.teamName?.trim() || null,
      jerseyNumber: input.jerseyNumber?.trim() || null,
      durationSeconds: input.durationSeconds ?? null,
    }).$returningId();
    return { id: created.id, url: stored.url };
  }),

  listMyClips: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    const clips = await db.select().from(drillClips).where(eq(drillClips.ownerOpenId, ctx.user.openId)).orderBy(desc(drillClips.createdAt));
    if (clips.length === 0) return [];
    const shares = await db.select().from(drillClipShares).where(inArray(drillClipShares.clipId, clips.map((clip) => clip.id)));
    const feedback = await db.select().from(drillClipFeedback).where(inArray(drillClipFeedback.clipId, clips.map((clip) => clip.id)));
    return clips.map((clip) => ({
      ...clip,
      shareCount: shares.filter((share) => share.clipId === clip.id).length,
      feedbackCount: feedback.filter((entry) => entry.clipId === clip.id).length,
    }));
  }),

  listMyShareableTeams: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    const memberships = await db.select().from(assessmentTeamMembers).where(eq(assessmentTeamMembers.userOpenId, ctx.user.openId));
    if (memberships.length === 0) return [];
    const teams = await db.select().from(assessmentTeams).where(inArray(assessmentTeams.id, memberships.map((membership) => membership.teamId)));
    return teams.map((team) => ({ ...team, role: memberships.find((membership) => membership.teamId === team.id)?.role ?? "athlete" }));
  }),

  /** Athlete explicitly grants a team view or coach-comment access to one owned clip. */
  shareClip: protectedProcedure
    .input(z.object({ clipId: z.number().int().positive(), teamId: z.number().int().positive(), permission: z.enum(["view", "comment"]) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await assertClipOwner(input.clipId, ctx.user.openId);
      const membership = await getMembership(input.teamId, ctx.user.openId);
      if (!membership) throw new TRPCError({ code: "FORBIDDEN", message: "Join a team before sharing a clip with it" });
      await db.insert(drillClipShares).values({
        clipId: input.clipId,
        teamId: input.teamId,
        permission: input.permission,
        sharedByOpenId: ctx.user.openId,
      }).onDuplicateKeyUpdate({ set: { permission: input.permission, sharedByOpenId: ctx.user.openId } });
      return { success: true };
    }),

  removeShare: protectedProcedure
    .input(z.object({ clipId: z.number().int().positive(), teamId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await assertClipOwner(input.clipId, ctx.user.openId);
      await db.delete(drillClipShares).where(and(eq(drillClipShares.clipId, input.clipId), eq(drillClipShares.teamId, input.teamId)));
      return { success: true };
    }),

  getTeamFeed: protectedProcedure.input(z.object({ teamId: z.number().int().positive() })).query(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    const membership = await getMembership(input.teamId, ctx.user.openId);
    if (!membership) throw new TRPCError({ code: "FORBIDDEN", message: "Join this team to view its shared clips" });
    const shares = await db.select().from(drillClipShares).where(eq(drillClipShares.teamId, input.teamId));
    if (shares.length === 0) return { role: membership.role, clips: [] };
    const clipIds = shares.map((share) => share.clipId);
    const [clips, feedback, owners] = await Promise.all([
      db.select().from(drillClips).where(inArray(drillClips.id, clipIds)).orderBy(desc(drillClips.createdAt)),
      db.select().from(drillClipFeedback).where(and(eq(drillClipFeedback.teamId, input.teamId), inArray(drillClipFeedback.clipId, clipIds))).orderBy(desc(drillClipFeedback.createdAt)),
      db.select({ openId: users.openId, name: users.name }).from(users).where(inArray(users.openId, shares.map((share) => share.sharedByOpenId))),
    ]);
    return {
      role: membership.role,
      clips: clips.map((clip) => ({
        ...clip,
        permission: shares.find((share) => share.clipId === clip.id)?.permission ?? "view",
        athleteName: owners.find((owner) => owner.openId === clip.ownerOpenId)?.name || "Athlete",
        feedback: feedback.filter((entry) => entry.clipId === clip.id),
      })),
    };
  }),

  addFeedback: protectedProcedure
    .input(z.object({
      clipId: z.number().int().positive(),
      teamId: z.number().int().positive(),
      message: z.string().min(2).max(2_000),
      focusArea: z.string().max(64).optional(),
      timestampSeconds: z.number().int().min(0).max(120).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [membership, share] = await Promise.all([
        getMembership(input.teamId, ctx.user.openId),
        db.select().from(drillClipShares).where(and(eq(drillClipShares.clipId, input.clipId), eq(drillClipShares.teamId, input.teamId))).limit(1),
      ]);
      const permission = share[0]?.permission ?? null;
      if (!canCoachGiveFeedback({ isCoach: membership?.role === "coach", sharePermission: permission })) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only a team coach can comment on clips shared with coach feedback enabled" });
      }
      const [created] = await db.insert(drillClipFeedback).values({
        clipId: input.clipId,
        teamId: input.teamId,
        coachOpenId: ctx.user.openId,
        message: input.message.trim(),
        focusArea: input.focusArea?.trim() || null,
        timestampSeconds: input.timestampSeconds ?? null,
      }).$returningId();
      return { id: created.id };
    }),

  deleteClip: protectedProcedure.input(z.object({ clipId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    await assertClipOwner(input.clipId, ctx.user.openId);
    await db.delete(drillClipFeedback).where(eq(drillClipFeedback.clipId, input.clipId));
    await db.delete(drillClipShares).where(eq(drillClipShares.clipId, input.clipId));
    await db.delete(drillClips).where(eq(drillClips.id, input.clipId));
    return { success: true };
  }),
});
