import { useState, type RefObject } from "react";
import { Download, FileImage, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { exportBlueprintNode, type BlueprintExportFormat } from "@/lib/platformBlueprintExport";

type BlueprintExportControlsProps = {
  targetRef: RefObject<HTMLElement | null>;
  basename?: string;
  label?: string;
};

export default function BlueprintExportControls({ targetRef, basename, label = "Export" }: BlueprintExportControlsProps) {
  const [activeFormat, setActiveFormat] = useState<BlueprintExportFormat | null>(null);

  const handleExport = async (format: BlueprintExportFormat) => {
    const target = targetRef.current;
    if (!target) {
      toast.error("The blueprint surface is not ready to export.");
      return;
    }

    setActiveFormat(format);
    try {
      await exportBlueprintNode(target, format, basename);
      toast.success(`High-quality ${format.toUpperCase()} blueprint downloaded.`);
    } catch (error) {
      console.error("[Blueprint export]", error);
      toast.error("Export could not be completed. Please try again.");
    } finally {
      setActiveFormat(null);
    }
  };

  return (
    <div className="flex items-center gap-1 rounded-xl border border-white/[0.10] bg-white/[0.035] p-1">
      <span className="hidden h-8 items-center gap-1.5 px-2 text-[9px] font-black uppercase tracking-[0.1em] text-white/42 lg:flex"><Download size={12} /> {label}</span>
      <button
        onClick={() => handleExport("png")}
        disabled={activeFormat !== null}
        aria-label="Download blueprint image"
        className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[10px] font-black uppercase tracking-[0.08em] text-white/65 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-wait disabled:opacity-55"
      >
        {activeFormat === "png" ? <Loader2 className="animate-spin" size={12} /> : <FileImage size={12} />} <span className="hidden sm:inline">PNG</span>
      </button>
      <button
        onClick={() => handleExport("pdf")}
        disabled={activeFormat !== null}
        aria-label="Download blueprint PDF"
        className="flex h-8 items-center gap-1.5 rounded-lg bg-[#aaff00]/[0.10] px-2 text-[10px] font-black uppercase tracking-[0.08em] text-[#b8ff40] transition hover:bg-[#aaff00]/[0.18] disabled:cursor-wait disabled:opacity-55"
      >
        {activeFormat === "pdf" ? <Loader2 className="animate-spin" size={12} /> : <FileText size={12} />} <span className="hidden sm:inline">PDF</span>
      </button>
    </div>
  );
}
