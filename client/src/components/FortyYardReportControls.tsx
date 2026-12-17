import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { analyzeFortyMarks, type FortyMarks } from "@/lib/fortyYardAnalyzer";
import { buildSplitReport, exportSplitReport, type SplitReportFormat } from "@/lib/fortyYardReportExport";

interface Props {
  marks: FortyMarks;
  fps: number;
  fileName: string;
  enabled: boolean;
}
const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#aaff00]/30 bg-[#aaff00]/10 px-4 py-2 text-sm font-semibold text-[#aaff00] transition-colors hover:bg-[#aaff00]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#aaff00] disabled:cursor-not-allowed disabled:opacity-40";
const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-[#0b1219] px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[#aaff00]/60 focus:outline-none disabled:opacity-50";

export default function FortyYardReportControls({ marks, fps, fileName, enabled }: Props) {
  const [athlete, setAthlete] = useState("");
  const [team, setTeam] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState<SplitReportFormat | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const result = useMemo(() => analyzeFortyMarks(marks), [marks]);
  const validationError = useMemo(() => {
    try { buildSplitReport({ marks, fps, fileName }); return ""; }
    catch (problem) { return problem instanceof Error ? problem.message : "Recheck your timing values before exporting."; }
  }, [marks, fps, fileName]);
  const eligible = enabled && !validationError;
  const disabled = !eligible || busy != null;

  const download = async (format: SplitReportFormat) => {
    if (disabled) return;
    setError(""); setStatus(""); setBusy(format);
    try {
      const report = buildSplitReport({ marks, fps, fileName, athlete, team, notes });
      await exportSplitReport(report, format);
      setStatus(`${format.toUpperCase()} download started. Check your browser downloads or file-sharing menu.`);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The report could not be exported. Please try again.");
    } finally { setBusy(null); }
  };

  return (
    <section aria-label="Export performance split report" className="mt-5 border-t border-white/10 pt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-bold"><Download size={16} className="text-[#aaff00]" /> Export split report</h3>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-white/50">Download a branded PDF for sharing or CSV for spreadsheets. Reports capture the current marks, playback fps, elapsed times, and average split speeds—not the video.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={buttonClass} disabled={disabled} onClick={() => download("pdf")}>
            {busy === "pdf" ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />}{busy === "pdf" ? "Preparing PDF…" : "Download PDF"}
          </button>
          <button className={buttonClass} disabled={disabled} onClick={() => download("csv")}>
            {busy === "csv" ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}{busy === "csv" ? "Preparing CSV…" : "Download CSV"}
          </button>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label htmlFor="split-report-athlete" className="text-xs text-white/60">Athlete (optional)<input id="split-report-athlete" className={inputClass} value={athlete} onChange={event => setAthlete(event.target.value)} maxLength={80} placeholder="Athlete name" disabled={busy != null} /></label>
        <label htmlFor="split-report-team" className="text-xs text-white/60">Team (optional)<input id="split-report-team" className={inputClass} value={team} onChange={event => setTeam(event.target.value)} maxLength={80} placeholder="Team or training group" disabled={busy != null} /></label>
        <label htmlFor="split-report-notes" className="text-xs text-white/60 sm:col-span-2">Report notes (optional)<textarea id="split-report-notes" className={inputClass} value={notes} onChange={event => setNotes(event.target.value)} maxLength={300} rows={2} placeholder="Surface, conditions, or coaching observations" disabled={busy != null} /></label>
      </div>
      <p className="mt-3 text-xs leading-5 text-white/45">{result.errors.length ? "Correct the mark order before exporting." : !result.intervals.length ? "Mark Start and at least one later yard line to enable downloads." : validationError ? validationError : !enabled ? "Wait for playback setup or fps estimation to finish before exporting." : result.total == null ? "Partial run: the report includes available splits only. Mark Finish for the complete 40-yard summary." : "Complete run: exports include the 40-yard summary and all available splits."} Exported files include the source filename and optional notes. Only include information you want to share.</p>
      <p className="mt-1 text-xs leading-5 text-white/40">Manual video timing is not official or certified. Downloads reflect the marks at the time you click; later edits do not update downloaded files. CSV preserves original Unicode text; PDF uses Latin-compatible substitutions where needed.</p>
      {status && <p role="status" className="mt-3 text-sm text-[#aaff00]">{status}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </section>
  );
}
