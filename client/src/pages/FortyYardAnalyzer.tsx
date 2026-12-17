import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, Flag, Film, RotateCcw, ShieldCheck, Timer, Upload, Zap } from "lucide-react";
import FortyYardReportControls from "@/components/FortyYardReportControls";
import {
  analyzeFortyMarks, fmt, FPS_CHOICES, MARKS, MPH_PER_FPS, startPlaybackFpsEstimate,
  steppedTime, validateLocalVideo, type FortyMarks, type MarkKey,
} from "@/lib/fortyYardAnalyzer";

// Reference values supplied with the analyzer, checked against NFL reporting.
const COMBINE_REFERENCES = [
  { name: "Xavier Worthy", year: 2024, time: 4.21 },
  { name: "Donte' Stallworth*", year: 2002, time: 4.22 },
  { name: "John Ross", year: 2017, time: 4.22 },
  { name: "Kalon Barnes", year: 2022, time: 4.23 },
  { name: "Chris Johnson", year: 2008, time: 4.24 },
];
const controlClass = "min-h-11 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#aaff00] disabled:cursor-not-allowed disabled:opacity-40";

export default function FortyYardAnalyzer() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cancelDetection = useRef<(() => void) | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [fps, setFps] = useState(60);
  const [time, setTime] = useState(0);
  const [marks, setMarks] = useState<FortyMarks>({});
  const [detecting, setDetecting] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => () => {
    cancelDetection.current?.();
    if (src) URL.revokeObjectURL(src);
  }, [src]);

  const stopDetection = useCallback(() => {
    cancelDetection.current?.();
    cancelDetection.current = null;
    setDetecting(false);
  }, []);

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateLocalVideo(file);
    if (problem) { setError(problem); return; }
    stopDetection();
    setReady(false);
    setError("");
    setNotice("");
    setSrc(URL.createObjectURL(file));
    setFileName(file.name);
    setMarks({});
    setTime(0);
  };

  const stepFrames = useCallback((count: number) => {
    const video = videoRef.current;
    if (!video || !ready || detecting) return;
    video.pause();
    video.currentTime = steppedTime(video.currentTime, count, fps, video.duration);
  }, [fps, ready, detecting]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      // Native video controls and form fields retain their own keyboard behavior.
      if (target?.closest("input, select, textarea, video, [contenteditable='true']") || event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && ready && !detecting) {
        event.preventDefault();
        stepFrames((event.key === "ArrowLeft" ? -1 : 1) * (event.shiftKey ? 5 : 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepFrames, ready, detecting]);

  const detectFps = () => {
    const video = videoRef.current;
    if (!video || !ready || detecting) return;
    setNotice("");
    setDetecting(true);
    cancelDetection.current = startPlaybackFpsEstimate(video,
      estimated => {
        setFps(estimated);
        setNotice(`Estimated playback rate: ${estimated} fps. Confirm it against the clip's export settings; skipped frames can affect the estimate.`);
      },
      message => setNotice(message),
      () => { setDetecting(false); cancelDetection.current = null; },
    );
  };

  const setMark = (key: MarkKey) => {
    const video = videoRef.current;
    if (!video || !ready || detecting || !Number.isFinite(video.currentTime)) return;
    video.pause();
    setMarks(previous => ({ ...previous, [key]: video.currentTime }));
  };
  const result = useMemo(() => analyzeFortyMarks(marks), [marks]);
  const frame = (value: number) => Math.round(value * fps);
  const canMark = ready && !detecting;
  const record = COMBINE_REFERENCES[0].time;

  return (
    <main className="min-h-screen bg-[#080d12] text-white">
      <header className="border-b border-[#aaff00]/15 bg-[#0d141b]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/simulator" className="flex min-h-11 items-center gap-2 text-sm text-white/65 hover:text-[#aaff00]"><ArrowLeft size={16} /> Cone Drill Builder</Link>
          <nav aria-label="Performance tools" className="flex flex-wrap gap-2">
            <Link href="/performance" className={controlClass}><Timer size={14} className="mr-2 inline" /> Performance Timer</Link>
            <Link href="/video-analysis" className={controlClass}><Film size={14} className="mr-2 inline" /> Video Analysis</Link>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <div className="mb-7 flex items-start gap-4">
          <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#aaff00]/30 bg-[#aaff00]/10 text-[#aaff00]"><Zap size={24} /></div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#aaff00]">Performance lab / frame-by-frame timing</p>
            <h1 className="mt-2 text-3xl font-black uppercase sm:text-5xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>40-Yard Dash Analyzer</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-white/60">Choose a side-on clip filmed with a stationary camera. Step through the footage, mark the start and yard-line crossings, then compare elapsed time and average split speeds.</p>
          </div>
        </div>
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#aaff00]/20 bg-[#aaff00]/5 px-4 py-3 text-xs leading-5 text-[#d2ecab]"><ShieldCheck size={17} className="shrink-0" /> Local-only analysis: your video stays in this browser. No upload, rendering, or cloud save. Leaving or refreshing this page clears the session.</div>

        <section aria-label="Video setup" className="mb-5 rounded-2xl border border-white/10 bg-[#101821] p-4 sm:p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <label htmlFor="forty-video" className="mb-2 flex items-center gap-2 text-sm font-semibold"><Upload size={15} className="text-[#aaff00]" /> Choose a dash video</label>
              <input id="forty-video" type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg,.mp4,.webm,.mov,.m4v,.ogv" onChange={onFile} className="min-h-11 w-full min-w-0 text-sm text-white/60 file:mr-3 file:rounded-lg file:border-0 file:bg-[#aaff00] file:px-3 file:py-2 file:font-semibold file:text-black" />
              <p className="mt-1 text-xs text-white/45">120 MB maximum · MP4 recommended for mobile</p>
            </div>
            <label htmlFor="forty-fps" className="text-sm text-white/70">Clip playback fps
              <select id="forty-fps" value={fps} disabled={detecting} onChange={event => { setFps(Number(event.target.value)); setNotice(""); }} className="ml-2 min-h-11 rounded-lg border border-white/15 bg-[#172330] px-3 text-white">
                {FPS_CHOICES.map(value => <option key={value} value={value}>{value} fps</option>)}
              </select>
            </label>
            <button onClick={detectFps} disabled={!ready || detecting} className={controlClass}>{detecting ? "Estimating…" : "Estimate fps"}</button>
            {detecting && <button onClick={stopDetection} className={controlClass}>Cancel estimate</button>}
          </div>
          <p className="mt-4 text-xs leading-5 text-white/45">Timing grid: {fmt(1 / fps, 3)} s per frame, not guaranteed accuracy. Use the encoded playback rate—not the original capture fps for slow-motion footage. Slow-motion elapsed times are not real-world dash times; use a normal-speed export. Frame seeking and fps estimates vary by browser.</p>
          {notice && <p role="status" className="mt-3 text-sm text-sky-300">{notice}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
        </section>

        <section aria-label="Frame review" className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-[#101821]">
          {src ? <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3 text-xs text-white/50"><span className="min-w-0 break-all">{fileName}</span><span>{ready ? "Ready to mark" : "Loading video…"}</span></div>
            <video key={src} ref={videoRef} src={src} controls playsInline preload="metadata" aria-label="40-yard dash video" className="aspect-video max-h-[65vh] w-full bg-black object-contain"
              onLoadedMetadata={event => {
                const video = event.currentTarget;
                const usable = Number.isFinite(video.duration) && video.duration > 0;
                setReady(usable);
                if (!usable) setError("This clip has no usable duration. Try a normal-speed MP4 export.");
              }}
              onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onSeeked={event => setTime(event.currentTarget.currentTime)}
              onError={() => { stopDetection(); setReady(false); setError("This browser cannot play the clip. Try an MP4 (H.264) export."); }} />
            <div className="flex flex-wrap items-center gap-2 px-4 py-4">
              {[-5, -1, 1, 5].map(count => <button key={count} onClick={() => stepFrames(count)} disabled={!canMark} aria-label={`Step ${Math.abs(count)} frame${Math.abs(count) > 1 ? "s" : ""} ${count < 0 ? "backward" : "forward"}`} className={controlClass}>{count > 0 ? "+" : "−"}{Math.abs(count)} fr</button>)}
              <span className="text-xs leading-5 text-white/60"><span className="font-mono text-[#aaff00]">Frame {frame(time)} · {fmt(time, 3)} s</span><br />Arrow keys step · Shift = 5 frames (outside video controls)</span>
            </div>
          </> : <div className="flex min-h-56 flex-col items-center justify-center px-5 py-12 text-center"><Film size={32} className="mb-4 text-[#aaff00]/60" /><p className="font-semibold">Choose a video to begin</p><p className="mt-2 max-w-md text-sm leading-6 text-white/45">Keep the 0, 10, 20, 30, and 40-yard lines visible. Record at normal speed with clear yard markers.</p></div>}
        </section>

        <section aria-label="Timing marks" className="mb-5">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Mark the run</h2><button onClick={() => setMarks({})} disabled={detecting || !Object.keys(marks).length} className={controlClass}><RotateCcw size={13} className="mr-1 inline" /> Reset marks</button></div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">{MARKS.map(mark => {
            const value = marks[mark.key];
            return <div key={mark.key} className={`rounded-xl border p-3 ${value != null ? "border-[#aaff00]/30 bg-[#aaff00]/5" : "border-white/10 bg-[#101821]"}`}>
              <button onClick={() => setMark(mark.key)} disabled={!canMark} className="min-h-20 w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#aaff00] disabled:opacity-40"><span className="block font-semibold"><Flag size={13} className="mr-2 inline text-[#aaff00]" />Mark {mark.label}</span><span className="mt-1 block min-h-9 text-xs leading-4 text-white/50">{mark.hint}</span><span className="mt-2 block text-xs font-mono text-[#aaff00]">{value != null ? `frame ${frame(value)} · ${fmt(value, 3)} s` : "not set"}</span></button>
              {value != null && <button disabled={detecting} onClick={() => setMarks(previous => { const next = { ...previous }; delete next[mark.key]; return next; })} className="mt-1 min-h-9 text-xs text-white/50 underline hover:text-white disabled:opacity-40" aria-label={`Clear ${mark.label} mark`}>Clear mark</button>}
            </div>;
          })}</div>
          {!!result.errors.length && <div role="alert" className="mt-3 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{result.errors.map(message => <p key={message}>{message}</p>)}</div>}
        </section>

        <section aria-label="Dash results" className="mb-5 rounded-2xl border border-white/10 bg-[#101821] p-4 sm:p-5">
          <h2 className="mb-3 text-lg font-bold">Result</h2>
          {result.total != null ? <>
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Video-derived 40-yard time</p>
            <div className="mt-2 font-mono text-5xl font-bold text-[#aaff00]">{fmt(result.total)} <span className="text-xl">s</span></div>
            <p className="mt-3 text-sm text-white/65">Average {fmt(120 / result.total, 1)} ft/s ({fmt(120 / result.total * MPH_PER_FPS, 1)} mph)</p>
            <p className="mt-2 text-sm text-white/50">{result.total < record ? `${fmt(record - result.total)} s below` : result.total === record ? "Equal to" : `${fmt(result.total - record)} s above`} Worthy's 4.21 s reference. Video/manual timing is not directly equivalent to official Combine timing.</p>
          </> : <p className="text-sm text-white/50">{result.errors.length ? "Correct the mark order before viewing results." : "Mark Start and Finish to get a time. Intermediate yard marks are optional."}</p>}
          {!!result.intervals.length && <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[400px] text-left text-sm"><caption className="mb-3 text-left text-xs text-white/50">Average speed between marked yard lines; missing marks create longer intervals.</caption><thead className="text-xs text-white/45"><tr><th scope="col" className="pb-2">Interval</th><th scope="col">Time</th><th scope="col">ft/s</th><th scope="col">mph</th></tr></thead><tbody>{result.intervals.map(interval => <tr key={interval.label} className="border-t border-white/10"><th scope="row" className="py-3 font-normal">{interval.label}</th><td className="font-mono">{fmt(interval.secs)} s</td><td className="font-mono text-[#aaff00]">{fmt(interval.feetPerSecond, 1)}</td><td className="font-mono">{fmt(interval.mph, 1)}</td></tr>)}</tbody></table></div>}
          {result.fastest && <p className="mt-3 text-sm text-white/60">Fastest marked interval average: {fmt(result.fastest.feetPerSecond, 1)} ft/s over {result.fastest.label}. This is not instantaneous peak speed.</p>}
          <FortyYardReportControls marks={marks} fps={fps} fileName={fileName} enabled={ready && !detecting} />
        </section>

        <section aria-label="NFL combine references" className="rounded-2xl border border-white/10 bg-[#101821] p-4 sm:p-5">
          <h2 className="mb-1 text-lg font-bold">NFL Combine speed references</h2><p className="mb-4 text-xs text-white/45">Historical NFL-reported marks, not a live leaderboard.</p>
          <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead className="text-xs text-white/45"><tr><th scope="col" className="pb-2">Athlete</th><th scope="col">Year</th><th scope="col">Time</th><th scope="col">Avg ft/s</th><th scope="col">Your difference</th></tr></thead><tbody>{COMBINE_REFERENCES.map(athlete => <tr key={athlete.name} className="border-t border-white/10"><th scope="row" className="py-3 font-normal">{athlete.name}</th><td>{athlete.year}</td><td className="font-mono text-[#aaff00]">{fmt(athlete.time)} s</td><td className="font-mono">{fmt(120 / athlete.time, 1)}</td><td className="font-mono">{result.total != null ? `${result.total - athlete.time >= 0 ? "+" : ""}${fmt(result.total - athlete.time)} s` : "—"}</td></tr>)}</tbody></table></div>
          <p className="mt-4 text-xs leading-5 text-white/45">*Stallworth's 2002 mark is NFL-reported; the NFL's current historical database begins in 2003. References: <a className="text-sky-300 underline" href="https://www.nfl.com/news/texas-wr-xavier-worthy-sets-nfl-scouting-combine-record-with-4-21-second-40-yard-dash" target="_blank" rel="noopener noreferrer">Worthy / Ross</a>, <a className="text-sky-300 underline" href="https://www.nfl.com/news/nfl-scouting-combine-defined-by-league-s-need-for-speed-0ap2000000325783" target="_blank" rel="noopener noreferrer">Stallworth / timing era</a>, <a className="text-sky-300 underline" href="https://www.nfl.com/news/baylor-s-kalon-barnes-runs-second-fastest-nfl-scouting-combine-40-yard-dash-sinc" target="_blank" rel="noopener noreferrer">Barnes</a>, <a className="text-sky-300 underline" href="https://www.nfl.com/photos/top-11-fastest-40-yard-dash-runs-0ap3000000917865" target="_blank" rel="noopener noreferrer">Johnson / historical results</a>.</p>
          <p className="mt-3 text-xs leading-5 text-white/45">For progress tracking only—not official, laser, or certified timing. Camera angle, frame rate, playback speed, and manual mark selection affect results. This page does not infer stride, foot turnover, or hip extension.</p>
        </section>
        <footer className="mt-7 text-xs text-white/35">© {new Date().getFullYear()} AIR AGENTS LLC · Cone Drill Builder</footer>
      </div>
    </main>
  );
}
