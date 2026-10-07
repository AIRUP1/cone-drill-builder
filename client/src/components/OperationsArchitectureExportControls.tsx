import { useState, type RefObject } from "react";
import { Download, FileImage, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  exportOperationsArchitectureNode,
  type OperationsArchitectureExportFormat,
} from "@/lib/operationsArchitectureExport";
import type { OperationsView } from "@/lib/operationsArchitecture";

type OperationsArchitectureExportControlsProps = {
  targetRef: RefObject<HTMLElement | null>;
  view: OperationsView;
  selectedNodeId: string;
};

export default function OperationsArchitectureExportControls({
  targetRef,
  view,
  selectedNodeId,
}: OperationsArchitectureExportControlsProps) {
  const [activeFormat, setActiveFormat] = useState<OperationsArchitectureExportFormat | null>(null);

  const exportCurrentView = async (format: OperationsArchitectureExportFormat) => {
    const target = targetRef.current;
    if (!target) {
      toast.error("The operations architecture view is not ready to export.");
      return;
    }

    setActiveFormat(format);
    try {
      await exportOperationsArchitectureNode(target, format, view, selectedNodeId);
      toast.success(`High-quality ${format.toUpperCase()} downloaded.`);
    } catch (error) {
      console.error("[Operations architecture export]", error);
      toast.error("Export could not be completed. Please try again.");
    } finally {
      setActiveFormat(null);
    }
  };

  return (
    <div className="flex items-center gap-1 rounded-xl border border-white/[0.10] bg-white/[0.035] p-1">
      <span className="hidden h-8 items-center gap-1.5 px-2 text-[9px] font-black uppercase tracking-[0.1em] text-white/42 lg:flex"><Download size={12} /> Export view</span>
      <button
        onClick={() => exportCurrentView("png")}
        disabled={activeFormat !== null}
        aria-label="Download current operations architecture as PNG"
        className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[10px] font-black uppercase tracking-[0.08em] text-white/65 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-wait disabled:opacity-55"
      >
        {activeFormat === "png" ? <Loader2 className="animate-spin" size={12} /> : <FileImage size={12} />} <span className="hidden sm:inline">PNG</span>
      </button>
      <button
        onClick={() => exportCurrentView("pdf")}
        disabled={activeFormat !== null}
        aria-label="Download current operations architecture as PDF"
        className="flex h-8 items-center gap-1.5 rounded-lg bg-cyan-300/[0.10] px-2 text-[10px] font-black uppercase tracking-[0.08em] text-cyan-100 transition hover:bg-cyan-300/[0.18] disabled:cursor-wait disabled:opacity-55"
      >
        {activeFormat === "pdf" ? <Loader2 className="animate-spin" size={12} /> : <FileText size={12} />} <span className="hidden sm:inline">PDF</span>
      </button>
    </div>
  );
}
