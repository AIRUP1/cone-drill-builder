import type { NextFunction, Request, Response } from "express";
import { TRPCError } from "@trpc/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const MAX_MEDIA_PHOTO_BYTES = 10 * 1024 * 1024;
export const MAX_MEDIA_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024;
export const MAX_TRAINING_VIDEO_BYTES = 50 * 1024 * 1024;

type UploadKind = "media-photo" | "media-video" | "document" | "training-video";

type UploadRule = {
  allowedMimeTypes: ReadonlySet<string>;
  maxBytes: number;
};

const UPLOAD_RULES: Record<UploadKind, UploadRule> = {
  "media-photo": {
    allowedMimeTypes: new Set(["image/jpeg", "image/png", "image/webp"]),
    maxBytes: MAX_MEDIA_PHOTO_BYTES,
  },
  "media-video": {
    allowedMimeTypes: new Set(["video/mp4", "video/webm", "video/quicktime"]),
    maxBytes: MAX_MEDIA_VIDEO_BYTES,
  },
  document: {
    allowedMimeTypes: new Set([
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "text/plain",
      "text/csv",
    ]),
    maxBytes: MAX_DOCUMENT_BYTES,
  },
  "training-video": {
    allowedMimeTypes: new Set(["video/mp4", "video/webm", "video/quicktime"]),
    maxBytes: MAX_TRAINING_VIDEO_BYTES,
  },
};

const DANGEROUS_EXTENSIONS = new Set([
  "7z", "apk", "app", "bat", "bin", "cab", "cmd", "com", "cpl", "dll", "dmg", "exe",
  "hta", "html", "htm", "iso", "jar", "js", "jse", "lnk", "mjs", "msi", "msp", "php",
  "ps1", "py", "scr", "sh", "svg", "vbe", "vbs", "wsf", "xlsm", "docm", "pptm",
]);

const BASE64_PATTERN = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function rejectUnsafeInput(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

function normalizeBase64(value: string): string {
  return value.replace(/\s/g, "");
}

export function decodeBase64Strict(value: string, maxBytes: number): Buffer {
  const normalized = normalizeBase64(value);
  const maximumBase64Length = Math.ceil(maxBytes * 4 / 3) + 8;

  if (!normalized || normalized.length > maximumBase64Length || !BASE64_PATTERN.test(normalized)) {
    rejectUnsafeInput("The upload payload is malformed or exceeds the allowed file size.");
  }

  const buffer = Buffer.from(normalized, "base64");
  if (!buffer.length || buffer.byteLength > maxBytes) {
    rejectUnsafeInput("The uploaded file is empty or exceeds the allowed file size.");
  }

  return buffer;
}

function detectBinaryFormat(buffer: Buffer): "image/jpeg" | "image/png" | "image/webp" | "application/pdf" | "video/webm" | "video/iso-bmff" | null {
  if (buffer.length >= 3 && buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  if (buffer.length >= 4 && buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return "video/webm";
  if (buffer.length >= 12 && buffer.subarray(4, 8).toString("ascii") === "ftyp") return "video/iso-bmff";
  return null;
}

function isLikelySafeText(buffer: Buffer): boolean {
  const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
  const lower = sample.toString("utf8").toLowerCase();
  let hasUnexpectedControl = false;
  for (let index = 0; index < sample.length; index += 1) {
    const byte = sample[index];
    if (byte < 0x09 || (byte > 0x0d && byte < 0x20)) {
      hasUnexpectedControl = true;
      break;
    }
  }
  const executableMarker = /(^#!|<script\b|<\/?html\b|<\?php|powershell\b|cmd\.exe\b)/i.test(lower);
  return !hasUnexpectedControl && !executableMarker;
}

function fileExtension(filename: string): string {
  const segment = filename.trim().split(".").pop();
  return segment ? segment.toLowerCase() : "";
}

export function sanitizeFilename(filename: string): string {
  const normalized = filename.normalize("NFKC").replace(/[\\/\0]/g, "_").replace(/[^A-Za-z0-9._-]/g, "_");
  return normalized.replace(/\.\.+/g, "_").replace(/^\.+/, "").slice(0, 96) || "upload";
}

function assertSupportedSignature(mimeType: string, buffer: Buffer): void {
  const detected = detectBinaryFormat(buffer);
  const needsBinarySignature = !["text/plain", "text/csv"].includes(mimeType);

  if (needsBinarySignature && !detected) {
    rejectUnsafeInput("The file signature does not match a supported image, PDF, or video format.");
  }

  if (mimeType === "video/mp4" || mimeType === "video/quicktime") {
    if (detected !== "video/iso-bmff") rejectUnsafeInput("The video signature does not match the declared file type.");
    return;
  }

  if (mimeType === "video/webm") {
    if (detected !== "video/webm") rejectUnsafeInput("The video signature does not match the declared file type.");
    return;
  }

  if (["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(mimeType) && detected !== mimeType) {
    rejectUnsafeInput("The file signature does not match the declared file type.");
  }

  if (["text/plain", "text/csv"].includes(mimeType) && !isLikelySafeText(buffer)) {
    rejectUnsafeInput("Text uploads cannot contain binary or executable content.");
  }
}

export function assertSafeUpload(input: {
  base64: string;
  originalFilename: string;
  mimeType: string;
  kind: UploadKind;
}): { buffer: Buffer; filename: string; mimeType: string; sizeBytes: number } {
  const rule = UPLOAD_RULES[input.kind];
  const filename = sanitizeFilename(input.originalFilename);
  const extension = fileExtension(filename);
  const mimeType = input.mimeType.trim().toLowerCase();

  if (!filename || filename === "upload" || DANGEROUS_EXTENSIONS.has(extension)) {
    rejectUnsafeInput("This file extension is blocked by the security policy.");
  }

  if (!rule.allowedMimeTypes.has(mimeType)) {
    rejectUnsafeInput("This file type is not permitted by the security policy.");
  }

  const buffer = decodeBase64Strict(input.base64, rule.maxBytes);
  assertSupportedSignature(mimeType, buffer);

  return { buffer, filename, mimeType, sizeBytes: buffer.byteLength };
}

function isPrivateAddress(address: string): boolean {
  if (address === "::1" || address === "0:0:0:0:0:0:0:1") return true;
  const version = isIP(address);
  if (version === 4) {
    const [a, b] = address.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168 || a >= 224;
  }
  if (version === 6) {
    const normalized = address.toLowerCase();
    return normalized.startsWith("fc") || normalized.startsWith("fd") || normalized.startsWith("fe80:") || normalized.startsWith("::ffff:127.");
  }
  return true;
}

export async function assertSafeExternalUrl(value: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    rejectUnsafeInput("Please provide a valid HTTPS media URL.");
  }

  if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) {
    rejectUnsafeInput("Only public HTTPS media URLs are permitted.");
  }

  const hostname = url.hostname.toLowerCase();
  if (!hostname || hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal") || isPrivateAddress(hostname)) {
    rejectUnsafeInput("Private network addresses are not permitted.");
  }

  try {
    const addresses = await lookup(hostname, { all: true, verbatim: true });
    if (!addresses.length || addresses.some(record => isPrivateAddress(record.address))) {
      rejectUnsafeInput("The media host must resolve to a public internet address.");
    }
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    rejectUnsafeInput("The media host could not be resolved safely.");
  }

  return url;
}

export type RateLimitDecision = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

export function createInMemoryRateLimiter({ windowMs, maxRequests }: { windowMs: number; maxRequests: number }) {
  const entries = new Map<string, { count: number; resetAt: number }>();

  return {
    consume(key: string, now = Date.now()): RateLimitDecision {
      const existing = entries.get(key);
      const entry = !existing || now >= existing.resetAt
        ? { count: 0, resetAt: now + windowMs }
        : existing;

      entry.count += 1;
      entries.set(key, entry);
      return {
        allowed: entry.count <= maxRequests,
        remaining: Math.max(0, maxRequests - entry.count),
        resetAt: entry.resetAt,
      };
    },
  };
}

export function createApiRateLimitMiddleware({ windowMs = 60_000, maxRequests = 90 }: { windowMs?: number; maxRequests?: number } = {}) {
  const limiter = createInMemoryRateLimiter({ windowMs, maxRequests });

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === "OPTIONS" || req.path === "/stripe/webhook") return next();
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const decision = limiter.consume(key);
    res.setHeader("RateLimit-Limit", String(maxRequests));
    res.setHeader("RateLimit-Remaining", String(decision.remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil(decision.resetAt / 1000)));

    if (!decision.allowed) {
      res.status(429).json({ error: "Too many requests. Please wait a minute and try again." });
      return;
    }
    next();
  };
}

export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  const isProduction = process.env.NODE_ENV === "production";
  const connectSources = isProduction
    ? "'self' https: wss:"
    : "'self' https: http: ws: wss:";

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=(), payment=(self \"https://js.stripe.com\")");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
      "form-action 'self'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      `connect-src ${connectSources}`,
      `script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"} https://js.stripe.com`,
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://js.stripe.com https://hooks.stripe.com",
    ].join("; "),
  );
  next();
}
