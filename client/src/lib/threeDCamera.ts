export type CameraPresetId = "sideline" | "overhead" | "follow" | "orbit";

export type CameraPreset = {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  description: string;
};

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: "sideline", label: "Sideline", shortLabel: "Side", description: "Broadcast-style view across the field." },
  { id: "overhead", label: "Overhead", shortLabel: "Top", description: "Top-down view for route and spacing detail." },
  { id: "follow", label: "Athlete follow", shortLabel: "Follow", description: "Tracking camera that follows the runner." },
  { id: "orbit", label: "Free orbit", shortLabel: "Orbit", description: "Manual drag-to-orbit director view." },
];

export const DEFAULT_CAMERA_PRESET: CameraPresetId = "sideline";

export function getCameraPreset(id: CameraPresetId | string | null | undefined): CameraPreset {
  return CAMERA_PRESETS.find((preset) => preset.id === id) ?? CAMERA_PRESETS[0];
}
