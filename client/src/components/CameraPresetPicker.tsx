import { Clapperboard, Crosshair, Eye, Move3d } from "lucide-react";
import { CAMERA_PRESETS, type CameraPresetId } from "@/lib/threeDCamera";

const ICONS = {
  sideline: Clapperboard,
  overhead: Eye,
  follow: Crosshair,
  orbit: Move3d,
} as const;

interface CameraPresetPickerProps {
  value: CameraPresetId;
  onChange: (preset: CameraPresetId) => void;
  compact?: boolean;
}

export default function CameraPresetPicker({ value, onChange, compact = false }: CameraPresetPickerProps) {
  return <div className={compact ? "mt-3 rounded-lg border p-2.5" : "mt-4 rounded-xl border p-3"} style={{ borderColor: "rgba(125,211,252,0.25)", background: "rgba(125,211,252,0.04)" }}>
    <div className="mb-2 flex items-center justify-between"><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] text-white/70" style={{ fontFamily: "Barlow Condensed, sans-serif" }}><Clapperboard size={13} style={{ color: "#7dd3fc" }} /> Camera director</p><span className="text-[9px] uppercase tracking-[0.08em] text-white/35">3D view</span></div>
    <div className="grid grid-cols-2 gap-1.5">
      {CAMERA_PRESETS.map((preset) => {
        const Icon = ICONS[preset.id];
        const active = preset.id === value;
        return <button key={preset.id} onClick={() => onChange(preset.id)} title={preset.description} className="flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-left transition-transform active:scale-[0.97]" style={{ background: active ? "rgba(125,211,252,0.14)" : "rgba(255,255,255,0.035)", border: `1px solid ${active ? "rgba(125,211,252,0.52)" : "rgba(255,255,255,0.08)"}`, color: active ? "#7dd3fc" : "rgba(255,255,255,0.55)" }}><Icon size={13} /><span className="text-[10px] font-black uppercase tracking-[0.04em]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{compact ? preset.shortLabel : preset.label}</span></button>;
      })}
    </div>
  </div>;
}
