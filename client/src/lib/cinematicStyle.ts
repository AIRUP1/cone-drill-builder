export type CinematicColorToken = {
  name: string;
  role: string;
  hex: string;
  glow: string;
  usage: string;
};

export const CINEMATIC_NEON_PALETTE: CinematicColorToken[] = [
  { name: "Obsidian Field", role: "Base", hex: "#050907", glow: "rgba(5, 9, 7, 0.96)", usage: "Page depth, cinematic negative space" },
  { name: "Graphite Glass", role: "Surface", hex: "#0B1210", glow: "rgba(11, 18, 16, 0.86)", usage: "Panels, cards, navigation" },
  { name: "Electric Lime", role: "Primary energy", hex: "#AAFF00", glow: "rgba(170, 255, 0, 0.42)", usage: "Primary CTA, selected state, progress" },
  { name: "Signal Cyan", role: "Data light", hex: "#67E8F9", glow: "rgba(103, 232, 249, 0.36)", usage: "Telemetry, secondary links, glass edges" },
  { name: "Voltage Magenta", role: "Momentum", hex: "#F472D0", glow: "rgba(244, 114, 208, 0.34)", usage: "Campaign moments, motion accents" },
  { name: "Cone Orange", role: "Field marker", hex: "#FB923C", glow: "rgba(251, 146, 60, 0.36)", usage: "Cones, warnings, tactical markers" },
  { name: "Ice White", role: "Readable type", hex: "#F8FAFC", glow: "rgba(248, 250, 252, 0.16)", usage: "Headlines and high-contrast labels" },
];

export const CINEMATIC_STYLE_RULES = [
  { label: "Depth", value: "Layer graphite glass surfaces over an obsidian field; reserve 12–16% opacity for internal glows." },
  { label: "Light", value: "Use one dominant lime energy source, cyan data rim light, and small magenta/orange punctuation—not all colors at equal intensity." },
  { label: "Typography", value: "Pair a compact uppercase condensed headline with a calm, legible sans-serif body. Never render critical copy inside generated imagery." },
  { label: "Motion", value: "Animate only transform and opacity: 160–240 ms for controls, 240–360 ms for panels, and honor reduced-motion preferences." },
  { label: "Accessibility", value: "Keep body copy on near-black surfaces at high contrast; use color with text, icon, or label—not color alone." },
] as const;

export const CINEMATIC_ASSET_PROMPTS = [
  { format: "Website hero", ratio: "16:9", prompt: "Premium 3D sports-performance environment, cinematic low-angle field, dark negative space for HTML headline, no text or logos." },
  { format: "Analytics texture", ratio: "16:9", prompt: "Abstract glass telemetry layers, data trails and field geometry, no text, no readable UI labels, low visual density behind content." },
  { format: "Product key art", ratio: "1:1", prompt: "Single glowing 3D athletic-performance object on a dark stage, centered, clean card-safe perimeter, no text or logos." },
  { format: "Social reel cover", ratio: "9:16", prompt: "Vertical athlete movement moment with luminous trajectory arc, bold subject silhouette, clear top and bottom safe areas, no text or logos." },
] as const;

export function getCinematicColor(name: string) {
  return CINEMATIC_NEON_PALETTE.find((token) => token.name === name);
}
