/**
 * Coaches Courses Router
 * Handles video streams, audio streams, and books/reading materials.
 * Includes progress tracking per user and admin course management.
 */
import { z } from "zod";
import { eq, and, desc, asc, like, or } from "drizzle-orm";
import { getDb } from "./db";
import { courses, courseProgress, type Course, type InsertCourse } from "../drizzle/schema";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";

// ─── Seed data for sample courses ───────────────────────────────────────────

const SEED_COURSES: Omit<InsertCourse, "id" | "createdAt" | "updatedAt">[] = [
  // VIDEO COURSES
  {
    title: "Mastering the 5-10-5 Shuttle Drill",
    description: "Complete video breakdown of the 5-10-5 shuttle drill used at the NFL Combine. Learn proper stance, first-step explosion, and deceleration mechanics.",
    content: null,
    mediaType: "video",
    instructorName: "Coach Marcus Webb",
    instructorTitle: "NFL Combine Prep Specialist",
    thumbnailUrl: null,
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    s3Key: null,
    durationSeconds: 2340,
    pageCount: null,
    sport: "Football",
    level: "intermediate",
    category: "speed_training",
    tags: "shuttle,combine,agility,football",
    isFeatured: 1,
    isPublic: 1,
    sortOrder: 1,
    authorOpenId: null,
  },
  {
    title: "Change of Direction: Biomechanics Deep Dive",
    description: "A comprehensive video series covering the science of change of direction -- hip angles, ground contact time, and force production for elite athletes.",
    content: null,
    mediaType: "video",
    instructorName: "Dr. Alicia Torres",
    instructorTitle: "Sports Biomechanics PhD, NSCA-CSCS",
    thumbnailUrl: null,
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    s3Key: null,
    durationSeconds: 5400,
    pageCount: null,
    sport: "All Sports",
    level: "advanced",
    category: "biomechanics",
    tags: "biomechanics,COD,science,deceleration",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 2,
    authorOpenId: null,
  },
  {
    title: "Soccer Cone Drills for Midfielders",
    description: "Position-specific cone drill sequences for soccer midfielders -- ball control, quick turns, and transition speed from defensive to attacking positions.",
    content: null,
    mediaType: "video",
    instructorName: "Coach Sofia Reyes",
    instructorTitle: "UEFA Pro License, Former MLS Coach",
    thumbnailUrl: null,
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    s3Key: null,
    durationSeconds: 3120,
    pageCount: null,
    sport: "Soccer",
    level: "intermediate",
    category: "position_specific",
    tags: "soccer,midfielder,ball control,cone drills",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 3,
    authorOpenId: null,
  },
  {
    title: "Basketball Defensive Footwork Fundamentals",
    description: "Video course on defensive slide steps, drop steps, and closeout mechanics for basketball players at all levels.",
    content: null,
    mediaType: "video",
    instructorName: "Coach DeShawn Harris",
    instructorTitle: "D1 Basketball Coach, 15 Years Experience",
    thumbnailUrl: null,
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    s3Key: null,
    durationSeconds: 2880,
    pageCount: null,
    sport: "Basketball",
    level: "beginner",
    category: "defense",
    tags: "basketball,defense,footwork,slides",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 4,
    authorOpenId: null,
  },
  {
    title: "Elite Speed Training: 40-Yard Dash Mechanics",
    description: "Film study and drill breakdowns for maximizing your 40-yard dash time. Covers stance, drive phase, transition, and top-end speed.",
    content: null,
    mediaType: "video",
    instructorName: "Rischad Whitfield",
    instructorTitle: "Footwork King, NFL Speed Coach",
    thumbnailUrl: null,
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    s3Key: null,
    durationSeconds: 4200,
    pageCount: null,
    sport: "Football",
    level: "elite",
    category: "speed_training",
    tags: "40-yard dash,speed,NFL,footwork king",
    isFeatured: 1,
    isPublic: 1,
    sortOrder: 5,
    authorOpenId: null,
  },
  // AUDIO COURSES
  {
    title: "The Coaching Mindset: Mental Frameworks for Peak Performance",
    description: "Audio series exploring the psychology of elite coaching -- motivation, communication, building team culture, and managing athlete psychology.",
    content: null,
    mediaType: "audio",
    instructorName: "Dr. James Okafor",
    instructorTitle: "Sports Psychologist, Olympic Coach Consultant",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: 7200,
    pageCount: null,
    sport: "All Sports",
    level: "advanced",
    category: "coaching_philosophy",
    tags: "mindset,psychology,coaching,mental performance",
    isFeatured: 1,
    isPublic: 1,
    sortOrder: 6,
    authorOpenId: null,
  },
  {
    title: "Periodization Principles for Speed and Agility",
    description: "Audio lecture series on programming agility and speed training across a full season -- loading, tapering, and peaking for competition.",
    content: null,
    mediaType: "audio",
    instructorName: "Coach Brendan O'Sullivan",
    instructorTitle: "NSCA-CSCS, Head S&C Coach",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: 5760,
    pageCount: null,
    sport: "All Sports",
    level: "advanced",
    category: "programming",
    tags: "periodization,programming,S&C,season planning",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 7,
    authorOpenId: null,
  },
  {
    title: "Nutrition for Speed Athletes: Fueling Agility Training",
    description: "Audio guide to sport nutrition for speed and agility athletes -- pre-training fueling, recovery nutrition, and hydration protocols.",
    content: null,
    mediaType: "audio",
    instructorName: "Dr. Keisha Monroe",
    instructorTitle: "Registered Dietitian, Sports Nutrition PhD",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: 4320,
    pageCount: null,
    sport: "All Sports",
    level: "intermediate",
    category: "nutrition",
    tags: "nutrition,fueling,recovery,hydration",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 8,
    authorOpenId: null,
  },
  {
    title: "Beginner Coach Podcast: Building Your First Drill Program",
    description: "Conversational audio series for new coaches -- how to design a cone drill curriculum, run efficient practices, and track athlete progress.",
    content: null,
    mediaType: "audio",
    instructorName: "Coach Tanya Williams",
    instructorTitle: "Youth Sports Coach, 10 Years Experience",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: 3600,
    pageCount: null,
    sport: "All Sports",
    level: "beginner",
    category: "coaching_philosophy",
    tags: "beginner,program design,youth coaching,drills",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 9,
    authorOpenId: null,
  },
  // BOOK COURSES
  {
    title: "The Complete Guide to Cone Drill Programming",
    description: "A comprehensive textbook covering drill selection, field setup, athlete assessment, and 12-week progressive training plans for all sports and positions.",
    content: `# The Complete Guide to Cone Drill Programming

## Chapter 1: Foundations of Agility Training

Agility is defined as the ability to rapidly change direction while maintaining balance, speed, and body control. Unlike straight-line speed, agility requires the integration of perceptual-cognitive processing with physical movement capabilities.

### 1.1 The Agility Framework

Modern sports science distinguishes between two components of agility:

**Reactive Agility** involves responding to an unpredictable stimulus -- a defender, a ball, or a coach's signal. This is the agility that matters most in competition.

**Planned Agility** involves executing pre-programmed movement patterns at maximum speed. Cone drills primarily train this component, building the motor patterns that underpin reactive movement.

### 1.2 Why Cone Drills Work

Cone drills create specific movement demands that transfer directly to sport performance:

- **Deceleration mechanics**: Learning to brake efficiently prevents injury and enables faster re-acceleration
- **Hip mobility**: Repeated change-of-direction movements develop hip flexor and rotator flexibility
- **Neuromuscular patterning**: Consistent drill repetition builds automatic movement responses

## Chapter 2: Drill Selection Principles

Selecting the right drills for your athletes requires matching movement demands to sport-specific requirements.

### 2.1 The Movement Demand Matrix

| Sport | Primary COD Pattern | Key Drill Type |
|-------|---------------------|----------------|
| Football (Skill) | Lateral shuffle + sprint | L-Drill, 5-10-5 |
| Soccer | Multi-directional + ball | T-Drill, Box Drill |
| Basketball | Defensive slide + closeout | Defensive Shuffle, Star Drill |
| Tennis | Split-step + lateral | Spider Drill, Hexagon |
| Lacrosse | Diagonal + sprint | Pro Agility, Illinois |

### 2.2 Beginner Programming

New athletes should begin with single-direction drills before progressing to multi-directional patterns. A 4-week introductory block might include:

**Week 1-2**: Straight-line acceleration/deceleration, basic lateral shuffles
**Week 3-4**: Simple two-cone drills, introduction to T-Drill at reduced speed

## Chapter 3: The 12-Week Speed and Agility Program

This program is designed for athletes with 6+ months of training experience seeking to improve their combine or tryout performance.

### Phase 1 (Weeks 1-4): Foundation
Focus on movement quality over speed. Each session should include 15-20 minutes of cone work after a thorough dynamic warm-up.

### Phase 2 (Weeks 5-8): Development
Introduce timed drills and competitive elements. Begin tracking split times to measure progress.

### Phase 3 (Weeks 9-12): Peak
Maximum intensity, competition simulation, and taper in the final week before testing.`,
    mediaType: "book",
    instructorName: "Coach Marcus Webb & Dr. Alicia Torres",
    instructorTitle: "NFL Combine Prep + Sports Biomechanics",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: null,
    pageCount: 248,
    sport: "All Sports",
    level: "intermediate",
    category: "programming",
    tags: "textbook,programming,agility,cone drills,complete guide",
    isFeatured: 1,
    isPublic: 1,
    sortOrder: 10,
    authorOpenId: null,
  },
  {
    title: "Speed Science: The Physics of Athletic Movement",
    description: "An accessible science book explaining the biomechanical and physiological principles behind speed, power, and agility -- written for coaches and athletes.",
    content: `# Speed Science: The Physics of Athletic Movement

## Introduction

Every time an athlete plants their foot and changes direction, they are executing a complex interaction between physics, biology, and neuroscience. This book demystifies those interactions, giving coaches and athletes the scientific foundation to train smarter.

## Part I: The Physics of Movement

### Chapter 1: Force, Mass, and Acceleration

Newton's Second Law -- F = ma -- is the foundation of athletic performance. To accelerate faster, an athlete must either produce more force or reduce their effective mass through technique and positioning.

**Ground Reaction Force (GRF)** is the force the ground exerts back on the athlete. Elite sprinters produce GRF values of 4-5 times their body weight during acceleration. Agility athletes must produce similar forces in lateral and diagonal directions.

### Chapter 2: The Mechanics of Deceleration

Deceleration is often overlooked in training, yet it is the most injury-prone phase of change-of-direction movements. Effective deceleration requires:

1. **Penultimate step preparation**: The second-to-last step before the cut must widen the base of support
2. **Hip loading**: The cutting hip must be loaded eccentrically to store elastic energy
3. **Shin angle**: A forward shin angle during deceleration increases braking force

### Chapter 3: Elastic Energy and the Stretch-Shortening Cycle

The stretch-shortening cycle (SSC) is the mechanism by which muscles store and release elastic energy during rapid movements. Cone drills, when performed at high intensity, train the SSC to become more efficient -- reducing ground contact time and increasing re-acceleration speed.

## Part II: The Biology of Speed

### Chapter 4: Muscle Fiber Types and Trainability

Fast-twitch (Type IIx) muscle fibers produce force rapidly but fatigue quickly. Slow-twitch (Type I) fibers are fatigue-resistant but slower. Most athletes have a mix, and training can shift the balance toward faster fiber types.

### Chapter 5: Neural Adaptations to Speed Training

The nervous system adapts to speed training faster than the muscular system. Early gains in agility performance (weeks 1-4) are primarily neural -- improved motor unit recruitment, synchronization, and rate coding.`,
    mediaType: "book",
    instructorName: "Dr. Alicia Torres",
    instructorTitle: "Sports Biomechanics PhD, NSCA-CSCS",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: null,
    pageCount: 312,
    sport: "All Sports",
    level: "advanced",
    category: "biomechanics",
    tags: "science,biomechanics,physics,speed,research",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 11,
    authorOpenId: null,
  },
  {
    title: "Youth Athlete Development: A Coach's Handbook",
    description: "Practical guide for youth coaches covering age-appropriate training, skill progression, parent communication, and creating a positive team culture.",
    content: `# Youth Athlete Development: A Coach's Handbook

## Foreword

Coaching youth athletes is one of the most rewarding -- and most consequential -- roles in sports. The habits, mindsets, and movement patterns young athletes develop in their formative years will shape their athletic careers and lifelong relationship with physical activity.

## Chapter 1: Long-Term Athlete Development (LTAD)

The LTAD model provides a framework for age-appropriate training that maximizes development while minimizing injury risk and burnout.

### The Six Stages of LTAD

| Stage | Age Range | Primary Focus |
|-------|-----------|---------------|
| Active Start | 0-6 | Fundamental movement, play |
| FUNdamentals | 6-9 | Basic movement skills, fun |
| Learn to Train | 9-12 | Sport-specific skills |
| Train to Train | 12-16 | Physical development |
| Train to Compete | 16-23 | Performance optimization |
| Train to Win | 18+ | Elite performance |

### Implications for Cone Drill Training

Young athletes (under 12) should focus on movement quality and enjoyment rather than timed performance. Introduce simple two-cone drills as games rather than tests. Save the stopwatch for athletes 14 and older.

## Chapter 2: Age-Appropriate Drill Progressions

### Ages 6-9: Movement Foundations
At this stage, the goal is developing basic locomotor skills -- running, jumping, hopping, skipping, and changing direction. Use colorful cones as visual targets in games rather than formal drills.

**Recommended activities:**
- Cone tag games
- Simple follow-the-leader patterns
- Freeze and change direction games

### Ages 10-12: Skill Introduction
Begin introducing named drills at low intensity. Focus on correct mechanics rather than speed.

**Recommended drills:**
- Basic T-Drill (walk-through first)
- Simple L-Drill
- Box drill at jogging pace

### Ages 13-15: Skill Development
Athletes can now handle moderate intensity and begin timing their performances. Introduce competition and goal-setting.

## Chapter 3: Creating a Positive Training Environment

Research consistently shows that athletes perform better and stay in sport longer when they experience a mastery-oriented climate -- one that emphasizes personal improvement over comparison with others.`,
    mediaType: "book",
    instructorName: "Coach Tanya Williams",
    instructorTitle: "Youth Sports Coach, Child Development Specialist",
    thumbnailUrl: null,
    mediaUrl: null,
    s3Key: null,
    durationSeconds: null,
    pageCount: 186,
    sport: "All Sports",
    level: "beginner",
    category: "youth_development",
    tags: "youth,LTAD,development,handbook,coaching",
    isFeatured: 0,
    isPublic: 1,
    sortOrder: 12,
    authorOpenId: null,
  },
];

// ─── Helper: seed courses if table is empty ──────────────────────────────────

async function seedCoursesIfEmpty(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select({ id: courses.id }).from(courses).limit(1);
  if (existing.length === 0) {
    await db.insert(courses).values(SEED_COURSES as InsertCourse[]);
  }
}

// ─── Router ──────────────────────────────────────────────────────────────────

export const coursesRouter = router({
  /** List courses with optional filters */
  list: publicProcedure
    .input(
      z.object({
        mediaType: z.enum(["video", "audio", "book", "all"]).default("all"),
        sport: z.string().optional(),
        level: z.enum(["beginner", "intermediate", "advanced", "elite", "all"]).default("all"),
        category: z.string().optional(),
        search: z.string().optional(),
        featuredOnly: z.boolean().default(false),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      await seedCoursesIfEmpty();
      const db = await getDb();
      if (!db) return [];

      const conditions = [eq(courses.isPublic, 1)];

      if (input.mediaType !== "all") {
        conditions.push(eq(courses.mediaType, input.mediaType));
      }
      if (input.sport && input.sport !== "All Sports") {
        conditions.push(
          or(eq(courses.sport, input.sport), eq(courses.sport, "All Sports"))!
        );
      }
      if (input.level !== "all") {
        conditions.push(eq(courses.level, input.level));
      }
      if (input.category) {
        conditions.push(eq(courses.category, input.category));
      }
      if (input.featuredOnly) {
        conditions.push(eq(courses.isFeatured, 1));
      }
      if (input.search) {
        const term = `%${input.search}%`;
        conditions.push(
          or(
            like(courses.title, term),
            like(courses.description, term),
            like(courses.instructorName, term),
            like(courses.tags, term)
          )!
        );
      }

      const rows = await db
        .select()
        .from(courses)
        .where(and(...conditions))
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return rows;
    }),

  /** Get a single course by ID */
  get: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      await seedCoursesIfEmpty();
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [course] = await db
        .select()
        .from(courses)
        .where(and(eq(courses.id, input.id), eq(courses.isPublic, 1)))
        .limit(1);
      if (!course) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Course not found" });
      }
      return course;
    }),

  /** Get featured courses */
  getFeatured: publicProcedure.query(async () => {
    await seedCoursesIfEmpty();
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(courses)
      .where(and(eq(courses.isFeatured, 1), eq(courses.isPublic, 1)))
      .orderBy(asc(courses.sortOrder))
      .limit(5);
  }),

  /** Get course stats (counts by type) */
  getStats: publicProcedure.query(async () => {
    await seedCoursesIfEmpty();
    const db = await getDb();
    if (!db) return { total: 0, video: 0, audio: 0, book: 0, featured: 0 };
    const all: Course[] = await db
      .select()
      .from(courses)
      .where(eq(courses.isPublic, 1));
    return {
      total: all.length,
      video: all.filter((c: Course) => c.mediaType === "video").length,
      audio: all.filter((c: Course) => c.mediaType === "audio").length,
      book: all.filter((c: Course) => c.mediaType === "book").length,
      featured: all.filter((c: Course) => c.isFeatured === 1).length,
    };
  }),

  /** Get progress for the current user across all courses */
  getMyProgress: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(courseProgress)
      .where(eq(courseProgress.userOpenId, ctx.user.openId));
  }),

  /** Get progress for a specific course for the current user */
  getCourseProgress: protectedProcedure
    .input(z.object({ courseId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;
      const [row] = await db
        .select()
        .from(courseProgress)
        .where(
          and(
            eq(courseProgress.userOpenId, ctx.user.openId),
            eq(courseProgress.courseId, input.courseId)
          )
        )
        .limit(1);
      return row ?? null;
    }),

  /** Upsert progress for a course */
  updateProgress: protectedProcedure
    .input(
      z.object({
        courseId: z.number(),
        status: z.enum(["not_started", "in_progress", "completed"]).optional(),
        positionSeconds: z.number().min(0).optional(),
        lastPage: z.number().min(0).optional(),
        progressPercent: z.number().min(0).max(100).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const existing = await db
        .select()
        .from(courseProgress)
        .where(
          and(
            eq(courseProgress.userOpenId, ctx.user.openId),
            eq(courseProgress.courseId, input.courseId)
          )
        )
        .limit(1);

      const isCompleted = input.status === "completed";
      const completedAt = isCompleted ? new Date() : undefined;

      if (existing.length === 0) {
        await db.insert(courseProgress).values({
          userOpenId: ctx.user.openId,
          courseId: input.courseId,
          status: input.status ?? "in_progress",
          positionSeconds: input.positionSeconds ?? 0,
          lastPage: input.lastPage ?? 0,
          progressPercent: input.progressPercent ?? 0,
          completedAt: completedAt ?? null,
        });
      } else {
        const updates: Partial<typeof courseProgress.$inferInsert> = {};
        if (input.status !== undefined) updates.status = input.status;
        if (input.positionSeconds !== undefined) updates.positionSeconds = input.positionSeconds;
        if (input.lastPage !== undefined) updates.lastPage = input.lastPage;
        if (input.progressPercent !== undefined) updates.progressPercent = input.progressPercent;
        if (completedAt !== undefined) updates.completedAt = completedAt;

        await db
          .update(courseProgress)
          .set(updates)
          .where(
            and(
              eq(courseProgress.userOpenId, ctx.user.openId),
              eq(courseProgress.courseId, input.courseId)
            )
          );
      }

      const [updated] = await db
        .select()
        .from(courseProgress)
        .where(
          and(
            eq(courseProgress.userOpenId, ctx.user.openId),
            eq(courseProgress.courseId, input.courseId)
          )
        )
        .limit(1);
      return updated;
    }),

  /** Create a new course (authenticated users) */
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        content: z.string().optional(),
        mediaType: z.enum(["video", "audio", "book"]),
        instructorName: z.string().optional(),
        instructorTitle: z.string().optional(),
        thumbnailUrl: z.string().url().optional(),
        mediaUrl: z.string().url().optional(),
        durationSeconds: z.number().min(0).optional(),
        pageCount: z.number().min(0).optional(),
        sport: z.string().optional(),
        level: z.enum(["beginner", "intermediate", "advanced", "elite"]).default("beginner"),
        category: z.string().default("general"),
        tags: z.string().optional(),
        isFeatured: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [inserted] = await db
        .insert(courses)
        .values({
          ...input,
          authorOpenId: ctx.user.openId,
          isFeatured: input.isFeatured ? 1 : 0,
          isPublic: 1,
          sortOrder: 99,
        })
        .$returningId();
      const [course] = await db
        .select()
        .from(courses)
        .where(eq(courses.id, inserted.id))
        .limit(1);
      return course;
    }),

  /** Update a course (owner only) */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        content: z.string().optional(),
        instructorName: z.string().optional(),
        instructorTitle: z.string().optional(),
        thumbnailUrl: z.string().url().optional(),
        mediaUrl: z.string().url().optional(),
        durationSeconds: z.number().min(0).optional(),
        pageCount: z.number().min(0).optional(),
        sport: z.string().optional(),
        level: z.enum(["beginner", "intermediate", "advanced", "elite"]).optional(),
        category: z.string().optional(),
        tags: z.string().optional(),
        isFeatured: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [course] = await db
        .select()
        .from(courses)
        .where(eq(courses.id, input.id))
        .limit(1);
      if (!course) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Course not found" });
      }
      if (course.authorOpenId && course.authorOpenId !== ctx.user.openId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your course" });
      }

      const { id, isFeatured, ...rest } = input;
      const updates: Partial<typeof courses.$inferInsert> = { ...rest };
      if (isFeatured !== undefined) updates.isFeatured = isFeatured ? 1 : 0;

      await db.update(courses).set(updates).where(eq(courses.id, id));
      const [updated] = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
      return updated;
    }),

  /** Delete a course (owner only) */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [course] = await db
        .select()
        .from(courses)
        .where(eq(courses.id, input.id))
        .limit(1);
      if (!course) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Course not found" });
      }
      if (course.authorOpenId && course.authorOpenId !== ctx.user.openId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your course" });
      }
      await db.delete(courseProgress).where(eq(courseProgress.courseId, input.id));
      await db.delete(courses).where(eq(courses.id, input.id));
      return { success: true };
    }),
});
