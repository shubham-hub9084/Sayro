export type PillSize = "compact" | "standard" | "wide";
export type PillShape = "capsule" | "squircle";
export type PillWaveform = "bars" | "dots" | "pulse" | "wave";
export type PillAccent =
  | "emerald"
  | "blue"
  | "coral"
  | "amber"
  | "violet"
  | "mono";
export type PillThemePreset =
  | "auto"
  | "obsidian"
  | "sayro"
  | "glass"
  | "pearl"
  | "ember";
export type PillMotion = "snappy" | "smooth" | "gentle";
export type PillOpacity = 80 | 90 | 100;

export interface OverlayPrefs {
  preset: PillThemePreset;
  size: PillSize;
  shape: PillShape;
  waveform: PillWaveform;
  accent: PillAccent;
  motion: PillMotion;
  opacity: PillOpacity;
  showCancel: boolean;
  showStatusDot: boolean;
  voiceGlow: boolean;
}

export const OVERLAY_PREFS_KEY = "sayro.overlay.prefs";
export const OVERLAY_PREFS_EVENT = "overlay-prefs-changed";

export const DEFAULT_OVERLAY_PREFS: OverlayPrefs = {
  preset: "auto",
  size: "standard",
  shape: "capsule",
  waveform: "bars",
  accent: "emerald",
  motion: "smooth",
  opacity: 100,
  showCancel: true,
  showStatusDot: true,
  voiceGlow: true,
};

export interface PillPresetSpec {
  id: PillThemePreset;
  label: string;
  surface: string;
  ink: string;
  muted: string;
  swatchSurface: string;
  swatchInk: string;
  rim: string;
  blur: boolean;
  defaultAccent: PillAccent;
}

export const PILL_PRESETS: Record<PillThemePreset, PillPresetSpec> = {
  auto: {
    id: "auto",
    label: "Auto",
    surface: "var(--dl-bg-surface)",
    ink: "var(--dl-ink-primary)",
    muted: "var(--s-muted)",
    swatchSurface: "linear-gradient(135deg, #fafafa 50%, #09090b 50%)",
    swatchInk: "#22c55e",
    rim: "var(--dl-rim)",
    blur: false,
    defaultAccent: "emerald",
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    surface: "#09090b",
    ink: "#ffffff",
    muted: "rgba(255, 255, 255, 0.7)",
    swatchSurface: "#09090b",
    swatchInk: "#ffffff",
    rim: "rgba(255, 255, 255, 0.16)",
    blur: false,
    defaultAccent: "emerald",
  },
  sayro: {
    id: "sayro",
    label: "Sayro Blue",
    surface: "#0a1622",
    ink: "#e7e9ea",
    muted: "rgba(231, 233, 234, 0.7)",
    swatchSurface: "#0a1622",
    swatchInk: "#1c9cf0",
    rim: "rgba(28, 156, 240, 0.34)",
    blur: false,
    defaultAccent: "blue",
  },
  glass: {
    id: "glass",
    label: "Glass",
    surface: "rgba(22, 24, 29, 0.78)",
    ink: "#f8fafc",
    muted: "rgba(248, 250, 252, 0.7)",
    swatchSurface: "rgba(32, 36, 44, 0.72)",
    swatchInk: "#f8fafc",
    rim: "rgba(255, 255, 255, 0.24)",
    blur: true,
    defaultAccent: "blue",
  },
  pearl: {
    id: "pearl",
    label: "Pearl",
    surface: "#fafafa",
    ink: "#09090b",
    muted: "rgba(9, 9, 11, 0.62)",
    swatchSurface: "#fafafa",
    swatchInk: "#09090b",
    rim: "rgba(9, 9, 11, 0.12)",
    blur: false,
    defaultAccent: "emerald",
  },
  ember: {
    id: "ember",
    label: "Ember",
    surface: "#140f10",
    ink: "#fff5f5",
    muted: "rgba(255, 245, 245, 0.68)",
    swatchSurface: "#140f10",
    swatchInk: "#f43f5e",
    rim: "rgba(244, 63, 94, 0.32)",
    blur: false,
    defaultAccent: "coral",
  },
};

export const PILL_PRESET_LIST: PillPresetSpec[] = [
  PILL_PRESETS.auto,
  PILL_PRESETS.obsidian,
  PILL_PRESETS.sayro,
  PILL_PRESETS.glass,
  PILL_PRESETS.pearl,
  PILL_PRESETS.ember,
];

export const PILL_ACCENT_HEX: Record<PillAccent, string> = {
  emerald: "#22c55e",
  blue: "#1c9cf0",
  coral: "#f43f5e",
  amber: "#f59e0b",
  violet: "#8b5cf6",
  mono: "var(--dl-ink-primary)",
};

export const PILL_ACCENT_GLOW: Record<PillAccent, string> = {
  emerald: "rgba(34, 197, 94, 0.36)",
  blue: "rgba(28, 156, 240, 0.36)",
  coral: "rgba(244, 63, 94, 0.36)",
  amber: "rgba(245, 158, 11, 0.34)",
  violet: "rgba(139, 92, 246, 0.36)",
  mono: "rgba(148, 163, 184, 0.25)",
};

const VALID_PRESETS = new Set<PillThemePreset>([
  "auto",
  "obsidian",
  "sayro",
  "glass",
  "pearl",
  "ember",
]);
const VALID_SIZES = new Set<PillSize>(["compact", "standard", "wide"]);
const VALID_SHAPES = new Set<PillShape>(["capsule", "squircle"]);
const VALID_WAVEFORMS = new Set<PillWaveform>([
  "bars",
  "dots",
  "pulse",
  "wave",
]);
const VALID_ACCENTS = new Set<PillAccent>([
  "emerald",
  "blue",
  "coral",
  "amber",
  "violet",
  "mono",
]);
const VALID_MOTIONS = new Set<PillMotion>(["snappy", "smooth", "gentle"]);
const VALID_OPACITIES = new Set<PillOpacity>([80, 90, 100]);

export function readOverlayPrefs(): OverlayPrefs {
  try {
    const raw = localStorage.getItem(OVERLAY_PREFS_KEY);
    if (!raw) return DEFAULT_OVERLAY_PREFS;
    const parsed = JSON.parse(raw) as Partial<OverlayPrefs>;
    return {
      preset:
        parsed.preset && VALID_PRESETS.has(parsed.preset)
          ? parsed.preset
          : DEFAULT_OVERLAY_PREFS.preset,
      size:
        parsed.size && VALID_SIZES.has(parsed.size)
          ? parsed.size
          : DEFAULT_OVERLAY_PREFS.size,
      shape:
        parsed.shape && VALID_SHAPES.has(parsed.shape)
          ? parsed.shape
          : DEFAULT_OVERLAY_PREFS.shape,
      waveform:
        parsed.waveform && VALID_WAVEFORMS.has(parsed.waveform)
          ? parsed.waveform
          : DEFAULT_OVERLAY_PREFS.waveform,
      accent:
        parsed.accent && VALID_ACCENTS.has(parsed.accent)
          ? parsed.accent
          : DEFAULT_OVERLAY_PREFS.accent,
      motion:
        parsed.motion && VALID_MOTIONS.has(parsed.motion)
          ? parsed.motion
          : DEFAULT_OVERLAY_PREFS.motion,
      opacity:
        parsed.opacity && VALID_OPACITIES.has(parsed.opacity)
          ? parsed.opacity
          : DEFAULT_OVERLAY_PREFS.opacity,
      showCancel:
        typeof parsed.showCancel === "boolean"
          ? parsed.showCancel
          : DEFAULT_OVERLAY_PREFS.showCancel,
      showStatusDot:
        typeof parsed.showStatusDot === "boolean"
          ? parsed.showStatusDot
          : DEFAULT_OVERLAY_PREFS.showStatusDot,
      voiceGlow:
        typeof parsed.voiceGlow === "boolean"
          ? parsed.voiceGlow
          : DEFAULT_OVERLAY_PREFS.voiceGlow,
    };
  } catch {
    return DEFAULT_OVERLAY_PREFS;
  }
}

export function saveOverlayPrefs(next: OverlayPrefs): void {
  try {
    localStorage.setItem(OVERLAY_PREFS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write errors in restricted contexts.
  }
}
