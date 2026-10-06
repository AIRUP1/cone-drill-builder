import { describe, expect, it } from "vitest";
import {
  assertSafeExternalUrl,
  assertSafeUpload,
  createInMemoryRateLimiter,
  sanitizeFilename,
} from "./securityGuardrails";

function base64(bytes: number[]): string {
  return Buffer.from(bytes).toString("base64");
}

describe("upload malware guardrails", () => {
  it("accepts a JPEG with a matching binary signature", () => {
    const result = assertSafeUpload({
      base64: base64([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]),
      originalFilename: "field-session.jpg",
      mimeType: "image/jpeg",
      kind: "media-photo",
    });

    expect(result.filename).toBe("field-session.jpg");
    expect(result.mimeType).toBe("image/jpeg");
    expect(result.sizeBytes).toBe(6);
  });

  it("rejects executable extensions even when a browser claims an image MIME type", () => {
    expect(() => assertSafeUpload({
      base64: base64([0xff, 0xd8, 0xff]),
      originalFilename: "training-photo.exe",
      mimeType: "image/jpeg",
      kind: "media-photo",
    })).toThrow(/extension is blocked/i);
  });

  it("rejects a mismatched image signature", () => {
    expect(() => assertSafeUpload({
      base64: base64([0x4d, 0x5a, 0x90, 0x00]),
      originalFilename: "session.jpg",
      mimeType: "image/jpeg",
      kind: "media-photo",
    })).toThrow(/signature/i);
  });

  it("rejects script content disguised as a text upload", () => {
    expect(() => assertSafeUpload({
      base64: Buffer.from("<script>alert('unsafe')</script>").toString("base64"),
      originalFilename: "notes.txt",
      mimeType: "text/plain",
      kind: "document",
    })).toThrow(/cannot contain binary or executable/i);
  });

  it("normalizes unsafe filename characters", () => {
    expect(sanitizeFilename("../../QB film #1?.mp4")).toBe("____QB_film__1_.mp4");
  });
});

describe("external URL and rate guardrails", () => {
  it("blocks local and private URL targets before an AI service can fetch them", async () => {
    await expect(assertSafeExternalUrl("https://127.0.0.1/private-video.mp4")).rejects.toThrow(/private network/i);
    await expect(assertSafeExternalUrl("https://localhost/secret.mp4")).rejects.toThrow(/private network/i);
    await expect(assertSafeExternalUrl("http://example.com/video.mp4")).rejects.toThrow(/only public https/i);
  });

  it("enforces a fixed-window request ceiling", () => {
    const limiter = createInMemoryRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    expect(limiter.consume("athlete", 10).allowed).toBe(true);
    expect(limiter.consume("athlete", 11).allowed).toBe(true);
    expect(limiter.consume("athlete", 12).allowed).toBe(false);
    expect(limiter.consume("athlete", 60_011).allowed).toBe(true);
  });
});
