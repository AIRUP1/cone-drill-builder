import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FortyYardAnalyzer from "../pages/FortyYardAnalyzer";
import {
  analyzeFortyMarks,
  estimatePlaybackFps,
  fmt,
  FPS_CHOICES,
  MAX_LOCAL_VIDEO_BYTES,
  MPH_PER_FPS,
  startPlaybackFpsEstimate,
  steppedTime,
  validateLocalVideo,
  type FortyMarks,
} from "./fortyYardAnalyzer";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("forty-yard timing and interval speeds", () => {
  it("uses elapsed time, feet per second, and mph rather than absolute video timestamps", () => {
    const result = analyzeFortyMarks({
      start: 2,
      y10: 3.5,
      y20: 4.5,
      y30: 5.3,
      finish: 6.3,
    });
    expect(result.errors).toEqual([]);
    expect(result.total).toBeCloseTo(4.3);
    expect(result.points.map(point => point.elapsed)).toEqual([
      0, 1.5, 2.5, 3.3, 4.3,
    ]);
    expect(result.intervals.map(interval => interval.label)).toEqual([
      "0–10 yd",
      "10–20 yd",
      "20–30 yd",
      "30–40 yd",
    ]);
    const expected = [
      [1.5, 20, 13.6363636364],
      [1, 30, 20.4545454545],
      [0.8, 37.5, 25.5681818182],
      [1, 30, 20.4545454545],
    ];
    result.intervals.forEach((interval, index) => {
      expect(interval.secs).toBeCloseTo(expected[index][0]);
      expect(interval.feetPerSecond).toBeCloseTo(expected[index][1]);
      expect(interval.mph).toBeCloseTo(expected[index][2]);
    });
    expect(result.fastest).toBe(result.intervals[2]);
    expect(MPH_PER_FPS).toBeCloseTo(0.6818181818);
  });

  it("accepts a start at exactly zero and derives a full forty-yard average", () => {
    const result = analyzeFortyMarks({ start: 0, finish: 5 });
    expect(result.errors).toEqual([]);
    expect(result.total).toBe(5);
    expect(result.points.map(point => point.elapsed)).toEqual([0, 5]);
    expect(result.intervals).toEqual([
      { label: "0–40 yd", secs: 5, feetPerSecond: 24, mph: 24 * MPH_PER_FPS },
    ]);
    expect(result.intervals[0].mph).toBeCloseTo(16.3636363636);
    expect(result.fastest).toBe(result.intervals[0]);
  });

  it("bridges missing yard marks with larger distances instead of inventing ten-yard splits", () => {
    const result = analyzeFortyMarks({ start: 1, y20: 3, finish: 5 });
    expect(result.errors).toEqual([]);
    expect(result.total).toBe(4);
    expect(result.points.map(point => point.yards)).toEqual([0, 20, 40]);
    expect(result.intervals.map(interval => interval.label)).toEqual([
      "0–20 yd",
      "20–40 yd",
    ]);
    for (const interval of result.intervals) {
      expect(interval.secs).toBe(2);
      expect(interval.feetPerSecond).toBe(30);
      expect(interval.mph).toBeCloseTo(20.4545454545);
    }
    expect(result.fastest).toBe(result.intervals[0]);
  });

  it("creates a thirty-yard interval when only the first intermediate mark is available", () => {
    const result = analyzeFortyMarks({ start: 0, y10: 1.5, finish: 4.5 });
    expect(result.intervals[1]).toMatchObject({
      label: "10–40 yd",
      secs: 3,
      feetPerSecond: 30,
    });
    expect(result.total).toBe(4.5);
  });

  it.each([
    ["no marks", {}],
    ["only a zero start", { start: 0 }],
    ["only a finish", { finish: 5 }],
    ["intermediates without a start", { y10: 1, y20: 2, finish: 5 }],
  ] satisfies [string, FortyMarks][])(
    "does not invent a result for %s",
    (_name, marks: FortyMarks) => {
      expect(analyzeFortyMarks(marks)).toEqual({
        total: null,
        points:
          marks.start == null ? [] : [expect.objectContaining({ elapsed: 0 })],
        intervals: [],
        fastest: null,
        errors: [],
      });
    }
  );

  it("allows partial intervals while withholding the total until Finish is marked", () => {
    const result = analyzeFortyMarks({ start: 0, y10: 1.5, y20: 2.5 });
    expect(result.total).toBeNull();
    expect(result.errors).toEqual([]);
    expect(result.points).toHaveLength(3);
    expect(result.intervals).toHaveLength(2);
    expect(result.fastest?.label).toBe("10–20 yd");
  });

  it.each([
    [
      "out-of-order intermediate marks",
      { start: 0, y10: 2, y20: 1, finish: 5 },
    ],
    ["finish before start", { start: 5, finish: 1 }],
    ["equal start and finish", { start: 0, finish: 0 }],
    [
      "equal consecutive intermediate marks",
      { start: 0, y10: 1, y20: 1, finish: 5 },
    ],
    [
      "out-of-order marks across a missing split",
      { start: 0, y10: 3, y30: 2, finish: 5 },
    ],
    ["NaN start", { start: Number.NaN, finish: 5 }],
    ["NaN intermediate", { start: 0, y20: Number.NaN, finish: 5 }],
    ["NaN finish", { start: 0, finish: Number.NaN }],
    ["negative start", { start: -1, finish: 5 }],
    ["negative intermediate", { start: 0, y10: -1, finish: 5 }],
    ["negative finish", { start: 0, finish: -1 }],
    ["infinite finish", { start: 0, finish: Infinity }],
    ["negative infinite start", { start: -Infinity, finish: 5 }],
  ] satisfies [string, FortyMarks][])(
    "suppresses all misleading results for %s",
    (_name, marks) => {
      const result = analyzeFortyMarks(marks);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.total).toBeNull();
      expect(result.points).toEqual([]);
      expect(result.intervals).toEqual([]);
      expect(result.fastest).toBeNull();
    }
  );

  it("identifies invalid timestamps and the yard marks that need re-marking", () => {
    expect(
      analyzeFortyMarks({ start: 0, y10: 2, y20: 1, finish: 5 }).errors.join(
        " "
      )
    ).toMatch(/20 yd must be after 10 yd/);
    expect(
      analyzeFortyMarks({ start: Number.NaN, finish: 5 }).errors.join(" ")
    ).toMatch(/Start must be a valid video timestamp/);
  });
});

describe("local video validation and frame stepping", () => {
  it.each(["mp4", "webm", "mov", "m4v", "ogv", "MP4"])(
    "accepts a supported .%s clip",
    extension => {
      expect(
        validateLocalVideo({
          name: `dash.${extension}`,
          type: "video/mp4",
          size: 1024,
        })
      ).toBeNull();
    }
  );

  it("allows an unknown MIME type for a supported extension and the exact size limit", () => {
    expect(MAX_LOCAL_VIDEO_BYTES).toBe(125_829_120);
    expect(
      validateLocalVideo({
        name: "dash.MOV",
        type: "",
        size: MAX_LOCAL_VIDEO_BYTES,
      })
    ).toBeNull();
  });

  it.each([
    ["empty file", { name: "dash.mp4", type: "video/mp4", size: 0 }, /empty/i],
    [
      "oversize clip",
      { name: "dash.mp4", type: "video/mp4", size: MAX_LOCAL_VIDEO_BYTES + 1 },
      /120 MB/i,
    ],
    [
      "unsupported extension",
      { name: "dash.avi", type: "video/avi", size: 100 },
      /Choose an MP4/i,
    ],
    [
      "non-video MIME",
      { name: "dash.mp4", type: "image/png", size: 100 },
      /Choose an MP4/i,
    ],
    [
      "no extension",
      { name: "dash", type: "video/mp4", size: 100 },
      /Choose an MP4/i,
    ],
    [
      "misleading suffix",
      { name: "dash.mp4.exe", type: "video/mp4", size: 100 },
      /Choose an MP4/i,
    ],
  ])("rejects %s before playback", (_name, file, message) => {
    expect(validateLocalVideo(file)).toMatch(message);
  });

  it("steps one or five frames on the selected fps grid", () => {
    expect(steppedTime(1, 1, 60, 10)).toBeCloseTo(61 / 60);
    expect(steppedTime(1, -1, 60, 10)).toBeCloseTo(59 / 60);
    expect(steppedTime(1, 5, 30, 10)).toBeCloseTo(35 / 30);
    expect(steppedTime(1, -5, 30, 10)).toBeCloseTo(25 / 30);
    expect(steppedTime(1.012, 1, 30, 10)).toBeCloseTo(31 / 30);
  });

  it("clamps seeking at the start and the exact end even when duration is off-grid", () => {
    expect(steppedTime(0, -1, 60, 10)).toBe(0);
    expect(steppedTime(0.01, -5, 60, 10)).toBe(0);
    expect(steppedTime(4.997, 5, 60, 5.003)).toBe(5.003);
    expect(steppedTime(5, 1, 60, 5)).toBe(5);
  });

  it.each([0, -1, Number.NaN, Infinity, -Infinity])(
    "safely handles unavailable duration %s",
    duration => {
      expect(steppedTime(1, 1, 60, duration)).toBe(0);
    }
  );

  it.each([
    [Number.NaN, 1, 60],
    [Infinity, 1, 60],
    [1, Number.NaN, 60],
    [1, Infinity, 60],
    [1, 1, 0],
    [1, 1, -30],
    [1, 1, Number.NaN],
    [1, 1, Infinity],
  ])(
    "does not return NaN or an invalid seek for time=%s frames=%s fps=%s",
    (time, frames, fps) => {
      expect(steppedTime(time, frames, fps, 10)).toBe(0);
    }
  );

  it("formats finite values and uses a placeholder for non-finite values", () => {
    expect(fmt(4.215)).toBe("4.21");
    expect(fmt(1 / 60, 3)).toBe("0.017");
    expect(fmt(0)).toBe("0.00");
    for (const value of [Number.NaN, Infinity, -Infinity])
      expect(fmt(value)).toBe("—");
  });
});

describe("playback fps statistics", () => {
  it.each(FPS_CHOICES)("identifies %s fps from positive frame deltas", fps => {
    expect(estimatePlaybackFps(Array(7).fill(1 / fps))).toBe(fps);
  });

  it("filters invalid and nonpositive deltas and uses an odd median resilient to outliers", () => {
    expect(
      estimatePlaybackFps([
        0,
        -1,
        Number.NaN,
        Infinity,
        -Infinity,
        0.5,
        1 / 60,
        1 / 60,
        1 / 60,
        1 / 60,
      ])
    ).toBe(60);
  });

  it("averages the two central deltas for an even median without mutating input", () => {
    const deltas = [0.9, 0.04, 0.01, 0.8, 0.02, 0.03];
    const original = [...deltas];
    expect(estimatePlaybackFps(deltas)).toBe(30);
    expect(deltas).toEqual(original);
  });

  it("snaps fractional playback fps to the closest offered choice", () => {
    expect(estimatePlaybackFps(Array(5).fill(1 / 29.97))).toBe(30);
    expect(estimatePlaybackFps(Array(5).fill(1 / 59.94))).toBe(60);
  });

  it.each([
    { label: "no samples", deltas: [] },
    { label: "one sample", deltas: [1 / 60] },
    { label: "four samples", deltas: Array(4).fill(1 / 60) },
    {
      label: "four valid samples plus invalid deltas",
      deltas: [1 / 60, 1 / 60, 1 / 60, 1 / 60, 0, -1, Number.NaN, Infinity],
    },
  ])("needs at least five usable positive deltas: $label", ({ deltas }) => {
    expect(estimatePlaybackFps(deltas)).toBeNull();
  });

  it.each([1 / 19, 1 / 261])(
    "rejects implausible playback rates for delta %s",
    delta => {
      expect(estimatePlaybackFps(Array(5).fill(delta))).toBeNull();
    }
  );
});

/** Only the media properties/events used by the real estimator; no DOM or module mocks. */
class FakeVideo {
  currentTime = 2.25;
  muted = false;
  playbackRate = 1.5;
  private nextId = 0;
  readonly frames = new Map<number, VideoFrameRequestCallback>();
  readonly listeners = new Map<string, Set<() => void>>();
  readonly play = vi.fn(() => Promise.resolve());
  readonly pause = vi.fn();
  readonly requestVideoFrameCallback = vi.fn(
    (callback: VideoFrameRequestCallback) => {
      const id = ++this.nextId;
      this.frames.set(id, callback);
      return id;
    }
  );
  readonly cancelVideoFrameCallback = vi.fn((id: number) => {
    this.frames.delete(id);
  });
  readonly addEventListener = vi.fn((type: string, listener: () => void) => {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(listener);
  });
  readonly removeEventListener = vi.fn((type: string, listener: () => void) => {
    this.listeners.get(type)?.delete(listener);
  });

  asVideo(): HTMLVideoElement {
    return this as unknown as HTMLVideoElement;
  }

  frame(mediaTime: number) {
    const entry = this.frames.entries().next().value;
    if (!entry) throw new Error("No pending video frame callback");
    const [id, callback] = entry;
    this.frames.delete(id);
    this.currentTime = mediaTime;
    callback(0, { mediaTime } as VideoFrameCallbackMetadata);
  }

  emit(type: string) {
    for (const listener of [...(this.listeners.get(type) ?? [])]) listener();
  }
}

function beginEstimate(media = new FakeVideo()) {
  const onResult = vi.fn();
  const onError = vi.fn();
  const onDone = vi.fn();
  const cancel = startPlaybackFpsEstimate(
    media.asVideo(),
    onResult,
    onError,
    onDone
  );
  return { media, onResult, onError, onDone, cancel };
}

function expectRestored(media: FakeVideo) {
  expect(media.currentTime).toBe(2.25);
  expect(media.muted).toBe(false);
  expect(media.playbackRate).toBe(1.5);
  expect(media.pause).toHaveBeenCalledTimes(1);
  expect(media.cancelVideoFrameCallback).toHaveBeenCalledTimes(1);
  expect(media.frames.size).toBe(0);
  expect(
    [...media.listeners.values()].every(listeners => listeners.size === 0)
  ).toBe(true);
  expect(media.removeEventListener).toHaveBeenCalledWith(
    "ended",
    expect.any(Function)
  );
  expect(media.removeEventListener).toHaveBeenCalledWith(
    "error",
    expect.any(Function)
  );
  expect(vi.getTimerCount()).toBe(0);
}

describe("HTMLVideoElement fps estimation lifecycle", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it.each([24, 60, 120])(
    "estimates %s fps, restores playback state, and cancels listeners, callbacks, and timer",
    fps => {
      const { media, onResult, onError, onDone, cancel } = beginEstimate();
      expect(media.muted).toBe(true);
      expect(media.playbackRate).toBe(1);
      expect(media.play).toHaveBeenCalledTimes(1);
      expect(media.frames.size).toBe(1);
      expect(media.listeners.get("ended")?.size).toBe(1);
      expect(media.listeners.get("error")?.size).toBe(1);
      expect(vi.getTimerCount()).toBe(1);
      for (let frame = 0; frame < 20; frame++) media.frame(3 + frame / fps);
      expect(onResult).not.toHaveBeenCalled();
      // Twenty deltas require twenty-one frames, including the initial baseline frame.
      const staleFrame = [...media.frames.values()][0];
      const staleEnded = [...media.listeners.get("ended")!][0];
      media.frame(3 + 20 / fps);
      expect(onResult).toHaveBeenCalledTimes(1);
      expect(onResult).toHaveBeenCalledWith(fps);
      expect(onError).not.toHaveBeenCalled();
      expect(onDone).toHaveBeenCalledTimes(1);
      expectRestored(media);
      cancel();
      staleFrame(0, { mediaTime: 99 } as VideoFrameCallbackMetadata);
      staleEnded();
      media.emit("error");
      vi.advanceTimersByTime(10_000);
      expect(onResult).toHaveBeenCalledTimes(1);
      expect(onDone).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();
      expectRestored(media);
    }
  );

  it("reports ended playback with insufficient frames, cleans up, and completes once", () => {
    const { media, onResult, onError, onDone } = beginEstimate();
    for (let frame = 0; frame < 5; frame++) media.frame(3 + frame / 60);
    media.emit("ended");
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.stringMatching(/Not enough reliable frames/i)
    );
    expect(onResult).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expectRestored(media);
    media.emit("ended");
    vi.advanceTimersByTime(8_000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("can estimate on ended playback once five deltas have been collected", () => {
    const { media, onResult, onError, onDone } = beginEstimate();
    for (let frame = 0; frame < 6; frame++) media.frame(3 + frame / 30);
    media.emit("ended");
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith(30);
    expect(onError).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expectRestored(media);
  });

  it("handles rejected play without an unhandled rejection or leaked resources", async () => {
    const media = new FakeVideo();
    media.play.mockRejectedValueOnce(new Error("NotAllowedError"));
    const { onResult, onError, onDone } = beginEstimate(media);
    await Promise.resolve();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.stringMatching(/Playback was blocked/i)
    );
    expect(onResult).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expectRestored(media);
    vi.advanceTimersByTime(8_000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("times out at eight seconds and restores position, mute, and playback rate", () => {
    const { media, onResult, onError, onDone } = beginEstimate();
    media.frame(3);
    vi.advanceTimersByTime(7_999);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.stringMatching(/timed out/i));
    expect(onResult).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expectRestored(media);
  });

  it("explicit cancellation is silent, idempotent, and suppresses late frames and events", () => {
    const { media, onResult, onError, onDone, cancel } = beginEstimate();
    media.frame(3);
    const staleFrame = [...media.frames.values()][0];
    const staleError = [...media.listeners.get("error")!][0];
    cancel();
    cancel();
    expectRestored(media);
    staleFrame(0, { mediaTime: 4 } as VideoFrameCallbackMetadata);
    staleError();
    media.emit("ended");
    vi.advanceTimersByTime(10_000);
    expect(onResult).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    // Cancellation owns cleanup only; the page resets its own detecting state.
    expect(onDone).not.toHaveBeenCalled();
    expectRestored(media);
  });

  it("suppresses a late play rejection after explicit cancellation", async () => {
    let rejectPlay!: (error: Error) => void;
    const media = new FakeVideo();
    media.play.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectPlay = reject;
        })
    );
    const { cancel, onResult, onError, onDone } = beginEstimate(media);
    cancel();
    rejectPlay(new Error("late rejection"));
    await Promise.resolve();
    expect(onResult).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expectRestored(media);
  });

  it("reports media errors and cleans up the active estimate", () => {
    const { media, onResult, onError, onDone } = beginEstimate();
    media.emit("error");
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.stringMatching(/could not be played/i)
    );
    expect(onResult).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expectRestored(media);
  });

  it("rejects unsupported frame callbacks without changing or starting the video", () => {
    const media = new FakeVideo();
    Object.assign(media, { requestVideoFrameCallback: undefined });
    const { cancel, onResult, onError, onDone } = beginEstimate(media);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.stringMatching(/cannot estimate frame rate/i)
    );
    expect(onResult).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    cancel();
    expect(media.play).not.toHaveBeenCalled();
    expect(media.pause).not.toHaveBeenCalled();
    expect(media.addEventListener).not.toHaveBeenCalled();
    expect(media.cancelVideoFrameCallback).not.toHaveBeenCalled();
    expect(media.currentTime).toBe(2.25);
    expect(media.muted).toBe(false);
    expect(media.playbackRate).toBe(1.5);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("forty-yard page server-rendered empty state", () => {
  beforeEach(() => {
    // The node Vitest config uses classic JSX; provide React, not a mocked page or module.
    vi.stubGlobal("React", React);
  });

  function renderPage() {
    return renderToStaticMarkup(
      React.createElement(Router, {
        ssrPath: "/forty-yard-analyzer",
        children: React.createElement(FortyYardAnalyzer),
      })
    );
  }

  it("renders without a DOM, video, recorded marks, or a fabricated dash time", () => {
    const html = renderPage();
    expect(html).toContain("40-Yard Dash Analyzer");
    expect(html).toContain("Choose a video to begin");
    expect(html).toContain("Mark Start and Finish to get a time");
    expect(html).toContain('type="file"');
    expect(html).toContain("120 MB maximum");
    expect(html).not.toContain("<video");
    expect(html).not.toContain("Video-derived 40-yard time");
    expect(html).not.toContain("Fastest marked interval average");
    expect(html).not.toContain('role="alert"');
    expect(html.match(/not set/g)).toHaveLength(5);
    const buttons = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? [];
    for (const label of [
      "Estimate fps",
      "Reset marks",
      "Mark Start",
      "Mark 10 yd",
      "Mark 20 yd",
      "Mark 30 yd",
      "Mark Finish",
    ]) {
      const button = buttons.find(markup =>
        markup.replace(/<[^>]+>/g, "").includes(label)
      );
      expect(button, label).toBeDefined();
      expect(button, label).toContain('disabled=""');
    }
  });

  it("explains local-only storage, timing limitations, and provides performance navigation", () => {
    const html = renderPage();
    for (const text of [
      "Local-only analysis",
      "your video stays in this browser",
      "No upload, rendering, or cloud save",
      "Leaving or refreshing this page clears the session",
      "not guaranteed accuracy",
      "Slow-motion elapsed times are not real-world dash times",
      "not official, laser, or certified timing",
      "manual mark selection affect results",
      "does not infer stride, foot turnover, or hip extension",
    ])
      expect(html).toContain(text);
    expect(html).toContain('aria-label="Performance tools"');
    expect(html).toContain('href="/simulator"');
    expect(html).toContain('href="/performance"');
    expect(html).toContain('href="/video-analysis"');
    expect(html).toContain("Performance Timer");
    expect(html).toContain("Video Analysis");
  });
});
