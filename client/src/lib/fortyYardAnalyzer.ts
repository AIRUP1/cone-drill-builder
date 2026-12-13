export type MarkKey = "start" | "y10" | "y20" | "y30" | "finish";
export type FortyMarks = Partial<Record<MarkKey, number>>;

export const MARKS: { key: MarkKey; label: string; yards: number; hint: string }[] = [
  { key: "start", label: "Start", yards: 0, hint: "First frame of movement" },
  { key: "y10", label: "10 yd", yards: 10, hint: "Torso crosses the 10-yard line" },
  { key: "y20", label: "20 yd", yards: 20, hint: "Torso crosses the 20-yard line" },
  { key: "y30", label: "30 yd", yards: 30, hint: "Torso crosses the 30-yard line" },
  { key: "finish", label: "Finish", yards: 40, hint: "Torso crosses the 40-yard line" },
];
export const FPS_CHOICES = [24, 25, 30, 48, 50, 60, 120, 240];
export const MPH_PER_FPS = 3600 / 5280;
export const MAX_LOCAL_VIDEO_BYTES = 120 * 1024 * 1024;

export function fmt(value: number, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

export function validateLocalVideo(file: Pick<File, "name" | "size" | "type">): string | null {
  if (!file.size) return "This file is empty. Choose a video clip.";
  if (file.size > MAX_LOCAL_VIDEO_BYTES) return "Choose a clip of 120 MB or less.";
  if (!/\.(mp4|webm|mov|m4v|ogv)$/i.test(file.name) || (file.type && !file.type.startsWith("video/"))) {
    return "Choose an MP4, WebM, MOV, M4V, or OGV video. MP4 is recommended for mobile.";
  }
  return null;
}

export function steppedTime(time: number, frames: number, fps: number, duration: number): number {
  if (![time, frames, fps, duration].every(Number.isFinite) || fps <= 0 || duration <= 0) return 0;
  return Math.min(Math.max((Math.round(time * fps) + frames) / fps, 0), duration);
}

export function estimatePlaybackFps(deltas: number[]): number | null {
  const valid = deltas.filter(delta => Number.isFinite(delta) && delta > 0).sort((a, b) => a - b);
  if (valid.length < 5) return null;
  const middle = Math.floor(valid.length / 2);
  const median = valid.length % 2 ? valid[middle] : (valid[middle - 1] + valid[middle]) / 2;
  const raw = 1 / median;
  if (raw < 20 || raw > 260) return null;
  return FPS_CHOICES.reduce((best, value) => Math.abs(value - raw) < Math.abs(best - raw) ? value : best);
}

export function analyzeFortyMarks(marks: FortyMarks) {
  const recorded = MARKS.filter(mark => marks[mark.key] != null).map(mark => ({ ...mark, time: marks[mark.key]! }));
  const errors: string[] = [];
  for (let index = 0; index < recorded.length; index++) {
    const point = recorded[index];
    if (!Number.isFinite(point.time) || point.time < 0) errors.push(`${point.label} must be a valid video timestamp.`);
    if (index && point.time <= recorded[index - 1].time) {
      errors.push(`${point.label} must be after ${recorded[index - 1].label}. Re-mark or clear that point.`);
    }
  }
  const valid = errors.length === 0;
  const total = valid && marks.start != null && marks.finish != null ? marks.finish - marks.start : null;
  const points = valid && marks.start != null ? recorded.map(point => ({ ...point, elapsed: point.time - marks.start! })) : [];
  const intervals = points.slice(1).map((point, index) => {
    const previous = points[index];
    const secs = point.time - previous.time;
    const feetPerSecond = (point.yards - previous.yards) * 3 / secs;
    return { label: `${previous.yards}–${point.yards} yd`, secs, feetPerSecond, mph: feetPerSecond * MPH_PER_FPS };
  });
  const fastest = intervals.reduce<null | (typeof intervals)[number]>((best, interval) => !best || interval.feetPerSecond > best.feetPerSecond ? interval : best, null);
  return { total, points, intervals, fastest, errors };
}

/** Estimates the encoded playback timeline, not the original camera capture rate. */
export function startPlaybackFpsEstimate(
  video: HTMLVideoElement,
  onResult: (fps: number) => void,
  onError: (message: string) => void,
  onDone: () => void,
): () => void {
  if (typeof video.requestVideoFrameCallback !== "function") {
    onError("This browser cannot estimate frame rate. Select the clip's playback fps manually.");
    onDone();
    return () => {};
  }
  const startAt = video.currentTime;
  const wasMuted = video.muted;
  const previousRate = video.playbackRate;
  let active = true;
  let callbackId: number | undefined;
  let timer: ReturnType<typeof setTimeout>;
  let last: number | undefined;
  const deltas: number[] = [];
  const cleanup = () => {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    if (callbackId != null && typeof video.cancelVideoFrameCallback === "function") video.cancelVideoFrameCallback(callbackId);
    video.removeEventListener("ended", completed);
    video.removeEventListener("error", failed);
    video.pause();
    video.muted = wasMuted;
    video.playbackRate = previousRate;
    if (Number.isFinite(startAt)) video.currentTime = startAt;
  };
  const finish = (error?: string) => {
    if (!active) return;
    const estimated = estimatePlaybackFps(deltas);
    cleanup();
    if (error) onError(error);
    else if (estimated) onResult(estimated);
    else onError("Not enough reliable frames. Select the clip's playback fps manually.");
    onDone();
  };
  const completed = () => finish();
  const failed = () => finish("This clip could not be played. Try an MP4 video.");
  const tick: VideoFrameRequestCallback = (_now, metadata) => {
    if (!active) return;
    if (last != null) deltas.push(metadata.mediaTime - last);
    last = metadata.mediaTime;
    if (deltas.length >= 20) finish();
    else callbackId = video.requestVideoFrameCallback(tick);
  };
  video.addEventListener("ended", completed);
  video.addEventListener("error", failed);
  video.muted = true;
  video.playbackRate = 1;
  timer = setTimeout(() => finish("Frame-rate estimation timed out. Select the clip's playback fps manually."), 8000);
  callbackId = video.requestVideoFrameCallback(tick);
  video.play().catch(() => finish("Playback was blocked. Play the video once, then retry, or select fps manually."));
  return cleanup;
}
