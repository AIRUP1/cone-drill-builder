// ============================================================
// Video Analysis Router
// Accepts a video URL (already uploaded to S3), sends it to
// the LLM with a structured prompt, and returns:
//   - movementBreakdown: text description of athlete movements
//   - detectedDrills:    list of matching cone drill names
//   - coneConfig:        suggested cone positions (x/y 0-100%)
//   - keyFrames:         timestamps of key direction changes
//   - coachingCues:      actionable coaching points
// ============================================================

import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

const ANALYSIS_SCHEMA = {
  name: "video_drill_analysis",
  strict: true,
  schema: {
    type: "object",
    properties: {
      athleteSummary: {
        type: "string",
        description: "2-3 sentence summary of the athlete's movement patterns observed in the video",
      },
      movementBreakdown: {
        type: "array",
        description: "Step-by-step breakdown of each movement phase",
        items: {
          type: "object",
          properties: {
            phase: { type: "string" },
            movement: { type: "string", enum: ["Sprint", "Backpedal", "Shuffle", "Crossover", "Carioca", "Drop Step", "Cut", "Deceleration", "Acceleration"] },
            description: { type: "string" },
            timestamp: { type: "string" },
          },
          required: ["phase", "movement", "description", "timestamp"],
          additionalProperties: false,
        },
      },
      detectedDrillType: {
        type: "string",
        description: "Best matching cone drill type (e.g. T-Drill, 5-10-5, Illinois Agility, L-Drill, Custom)",
      },
      detectedSport: {
        type: "string",
        description: "Primary sport the drill appears designed for",
      },
      conePositions: {
        type: "array",
        description: "Suggested cone positions as percentage coordinates (0-100) on a field canvas",
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            x: { type: "number" },
            y: { type: "number" },
            order: { type: "number" },
          },
          required: ["label", "x", "y", "order"],
          additionalProperties: false,
        },
      },
      keyMoments: {
        type: "array",
        description: "Key moments in the drill (direction changes, accelerations, etc.)",
        items: {
          type: "object",
          properties: {
            timestamp: { type: "string" },
            event: { type: "string" },
            importance: { type: "string", enum: ["high", "medium", "low"] },
          },
          required: ["timestamp", "event", "importance"],
          additionalProperties: false,
        },
      },
      coachingCues: {
        type: "array",
        description: "Actionable coaching points based on observed movement",
        items: { type: "string" },
      },
      performanceMetrics: {
        type: "object",
        properties: {
          estimatedDistance: { type: "string" },
          directionChanges: { type: "number" },
          dominantMovement: { type: "string" },
          intensityLevel: { type: "string", enum: ["Low", "Moderate", "High", "Maximum"] },
        },
        required: ["estimatedDistance", "directionChanges", "dominantMovement", "intensityLevel"],
        additionalProperties: false,
      },
    },
    required: [
      "athleteSummary",
      "movementBreakdown",
      "detectedDrillType",
      "detectedSport",
      "conePositions",
      "keyMoments",
      "coachingCues",
      "performanceMetrics",
    ],
    additionalProperties: false,
  },
};

export const videoRouter = router({
  // Analyze a video URL and return structured movement breakdown
  analyzeVideo: publicProcedure
    .input(
      z.object({
        videoUrl: z.string().url(),
        mimeType: z.enum(["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"]).default("video/mp4"),
        context: z.string().optional(), // optional coach context e.g. "This is a 5-10-5 drill"
      })
    )
    .mutation(async ({ input }) => {
      const { videoUrl, mimeType, context } = input;

      const systemPrompt = `You are an elite sports performance analyst and certified strength & conditioning specialist. 
You analyze athlete training videos to identify movement patterns, cone drill configurations, and provide actionable coaching feedback.
When analyzing videos, focus on:
- Exact movement types (sprint, shuffle, backpedal, carioca, crossover, cut, drop step)
- Direction change mechanics and body positioning
- Cone placement patterns that match known agility drills
- Performance indicators and coaching improvement points
Always provide structured, precise analysis suitable for coaches and athletes.`;

      const userMessage = context
        ? `Analyze this athlete training video. Coach's context: "${context}". Identify all movement patterns, the drill type being performed, and provide cone positions as percentage coordinates on a 100x100 field grid.`
        : `Analyze this athlete training video. Identify all movement patterns, the drill type being performed, suggest cone positions as percentage coordinates on a 100x100 field grid, and provide coaching cues.`;

      const result = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              {
                type: "file_url",
                file_url: {
                  url: videoUrl,
                  mime_type: mimeType as "video/mp4",
                },
              },
              { type: "text", text: userMessage },
            ],
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: ANALYSIS_SCHEMA,
        },
        max_tokens: 4096,
      });

      const raw = result.choices[0]?.message?.content;
      if (!raw || typeof raw !== "string") {
        throw new Error("No analysis result returned from AI");
      }

      const analysis = JSON.parse(raw);
      return { success: true, analysis };
    }),

  // Upload a video file (base64) to S3 and return the URL
  uploadVideo: publicProcedure
    .input(
      z.object({
        base64Data: z.string(),
        mimeType: z.string(),
        fileName: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const { base64Data, mimeType, fileName } = input;

      // Decode base64 to buffer
      const buffer = Buffer.from(base64Data, "base64");
      const ext = fileName.split(".").pop() ?? "mp4";
      const key = `video-uploads/${nanoid()}.${ext}`;

      const { url } = await storagePut(key, buffer, mimeType);
      return { url, key };
    }),

  // Analyze an image frame (base64) for movement snapshot
  analyzeFrame: publicProcedure
    .input(
      z.object({
        imageUrl: z.string(),
        context: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { imageUrl, context } = input;

      const result = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are a sports movement analyst. Analyze this training image and describe the athlete's body position, movement type, and any visible training equipment or cones.",
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: imageUrl, detail: "high" },
              },
              {
                type: "text",
                text: context
                  ? `Analyze this training frame. Context: ${context}. Describe movement type, body mechanics, and any visible cones or equipment.`
                  : "Analyze this training frame. Describe movement type, body mechanics, and any visible cones or equipment.",
              },
            ],
          },
        ],
        max_tokens: 1024,
      });

      const content = result.choices[0]?.message?.content;
      const text = typeof content === "string" ? content : "";
      return { analysis: text };
    }),
});
