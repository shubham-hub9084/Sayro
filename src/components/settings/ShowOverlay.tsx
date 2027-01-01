import React, { useEffect, useState } from "react";
import { emit } from "@tauri-apps/api/event";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Dropdown } from "../ui/Dropdown";
import { SettingContainer } from "../ui/SettingContainer";
import { Switch } from "../ui/Switch";
import { useSettings } from "../../hooks/useSettings";
import {
  DEFAULT_OVERLAY_PREFS,
  OVERLAY_PREFS_EVENT,
  PILL_ACCENT_GLOW,
  PILL_ACCENT_HEX,
  PILL_PRESETS,
  PILL_PRESET_LIST,
  readOverlayPrefs,
  saveOverlayPrefs,
  type OverlayPrefs,
  type PillAccent,
  type PillMotion,
  type PillOpacity,
  type PillShape,
  type PillSize,
  type PillThemePreset,
  type PillWaveform,
} from "@/lib/utils/overlayPrefs";
import type { OverlayPosition, OverlayStyle } from "@/bindings";

interface ShowOverlayProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

const ACCENT_OPTIONS: { value: PillAccent; label: string; dot: string }[] = [
  { value: "emerald", label: "Emerald", dot: "#22c55e" },
  { value: "blue", label: "Blue", dot: "#1c9cf0" },
  { value: "coral", label: "Coral", dot: "#f43f5e" },
  { value: "amber", label: "Amber", dot: "#f59e0b" },
  { value: "violet", label: "Violet", dot: "#8b5cf6" },
  { value: "mono", label: "Mono", dot: "var(--color-text)" },
];

const OPACITY_OPTIONS: PillOpacity[] = [80, 90, 100];

const BASE_BARS = [0.28, 0.55, 0.85, 1.0, 0.72, 0.96, 0.68, 0.45, 0.26];
const BASE_DOTS = [0.25, 0.5, 0.85, 1.0, 0.85, 0.5, 0.25];

export const ShowOverlay: React.FC<ShowOverlayProps> = React.memo(
  ({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { getSetting, updateSetting, isUpdating } = useSettings();
    const [prefs, setPrefs] = useState<OverlayPrefs>(() => readOverlayPrefs());
    const [previewMode, setPreviewMode] = useState<"listening" | "working">(
      "listening",
    );
    const [tick, setTick] = useState(0);

    useEffect(() => {
      setPrefs(readOverlayPrefs());
    }, []);

    // Gentle live demo animation inside the settings preview stage.
    useEffect(() => {
      if (previewMode !== "listening") return;
      const id = window.setInterval(() => setTick((n) => (n + 1) % 1000), 140);
      return () => window.clearInterval(id);
    }, [previewMode]);

    const updatePrefs = (patch: Partial<OverlayPrefs>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        saveOverlayPrefs(next);
        void emit(OVERLAY_PREFS_EVENT, next);
        return next;
      });
    };

    const selectPreset = (preset: PillThemePreset) => {
      updatePrefs({
        preset,
        accent: PILL_PRESETS[preset].defaultAccent,
      });
    };

    const resetPrefs = () => {
      saveOverlayPrefs(DEFAULT_OVERLAY_PREFS);
      setPrefs(DEFAULT_OVERLAY_PREFS);
      void emit(OVERLAY_PREFS_EVENT, DEFAULT_OVERLAY_PREFS);
    };

    const styleOptions = [
      {
        value: "none",
        label: t("settings.advanced.overlay.style.options.none"),
      },
      {
        value: "minimal",
        label: t("settings.advanced.overlay.style.options.minimal"),
      },
      {
        value: "live",
        label: t("settings.advanced.overlay.style.options.live"),
      },
    ];

    const positionOptions = [
      {
        value: "bottom",
        label: t("settings.advanced.overlay.position.options.bottom"),
      },
      {
        value: "top",
        label: t("settings.advanced.overlay.position.options.top"),
      },
    ];

    const sizeOptions = [
      {
        value: "compact",
        label: t("settings.advanced.overlay.size.compact", {
          defaultValue: "Compact",
        }),
      },
      {
        value: "standard",
        label: t("settings.advanced.overlay.size.standard", {
          defaultValue: "Standard",
        }),
      },
      {
        value: "wide",
        label: t("settings.advanced.overlay.size.wide", {
          defaultValue: "Wide",
        }),
      },
    ];

    const shapeOptions = [
      {
        value: "capsule",
        label: t("settings.advanced.overlay.shape.capsule", {
          defaultValue: "Capsule",
        }),
      },
      {
        value: "squircle",
        label: t("settings.advanced.overlay.shape.squircle", {
          defaultValue: "Squircle",
        }),
      },
    ];

    const waveformOptions = [
      {
        value: "bars",
        label: t("settings.advanced.overlay.waveform.bars", {
          defaultValue: "Bars",
        }),
      },
      {
        value: "dots",
        label: t("settings.advanced.overlay.waveform.dots", {
          defaultValue: "Dots",
        }),
      },
      {
        value: "wave",
        label: t("settings.advanced.overlay.waveform.wave", {
          defaultValue: "Wave",
        }),
      },
      {
        value: "pulse",
        label: t("settings.advanced.overlay.waveform.pulse", {
          defaultValue: "Pulse",
        }),
      },
    ];

    const motionOptions = [
      {
        value: "snappy",
        label: t("settings.advanced.overlay.motion.snappy", {
          defaultValue: "Snappy",
        }),
      },
      {
        value: "smooth",
        label: t("settings.advanced.overlay.motion.smooth", {
          defaultValue: "Smooth",
        }),
      },
      {
        value: "gentle",
        label: t("settings.advanced.overlay.motion.gentle", {
          defaultValue: "Gentle",
        }),
      },
    ];

    const selectedStyle = (getSetting("overlay_style") ||
      "live") as OverlayStyle;
    const selectedPosition: OverlayPosition =
      getSetting("overlay_position") === "top" ? "top" : "bottom";

    const preset = PILL_PRESETS[prefs.preset];
    const isAuto = prefs.preset === "auto";
    const previewSurface = isAuto ? "var(--color-background)" : preset.surface;
    const previewInk = isAuto ? "var(--color-text)" : preset.ink;
    const previewRim = isAuto ? "var(--color-line-strong)" : preset.rim;
    const previewAccent =
      prefs.accent === "mono" ? previewInk : PILL_ACCENT_HEX[prefs.accent];
    const previewGlow = PILL_ACCENT_GLOW[prefs.accent];
    const previewWidth =
      previewMode === "working"
        ? prefs.size === "compact"
          ? 152
          : prefs.size === "wide"
            ? 196
            : 168
        : prefs.size === "compact"
          ? 124
          : prefs.size === "wide"
            ? 176
            : 142;
    const previewHeight =
      prefs.size === "compact" ? 32 : prefs.size === "wide" ? 38 : 36;
    const previewRadius = prefs.shape === "squircle" ? 12 : 9999;

    const animAmp = (idx: number) =>
      0.32 + 0.68 * Math.abs(Math.sin(tick * 0.45 + idx * 0.72));

    const isDefault =
      JSON.stringify(prefs) === JSON.stringify(DEFAULT_OVERLAY_PREFS);

    return (
      <>
        <SettingContainer
          title={t("settings.advanced.overlay.style.title")}
          description={t("settings.advanced.overlay.style.description")}
          descriptionMode={descriptionMode}
          grouped={grouped}
        >
          <Dropdown
            options={styleOptions}
            selectedValue={selectedStyle}
            onSelect={(value) =>
              updateSetting("overlay_style", value as OverlayStyle)
            }
            disabled={isUpdating("overlay_style")}
          />
        </SettingContainer>

        {selectedStyle !== "none" && (
          <>
            {/* Interactive Studio Preview Stage */}
            <div className="px-4 py-3.5 border-t border-line/60 space-y-3 bg-surface-high/15">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-full border border-line bg-surface p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("listening")}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-colors ${
                      previewMode === "listening"
                        ? "bg-background text-text shadow-sm"
                        : "text-ink-3 hover:text-text"
                    }`}
                  >
                    {t("settings.advanced.overlay.previewListening", {
                      defaultValue: "Listening",
                    })}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("working")}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-colors ${
                      previewMode === "working"
                        ? "bg-background text-text shadow-sm"
                        : "text-ink-3 hover:text-text"
                    }`}
                  >
                    {t("settings.advanced.overlay.previewWorking", {
                      defaultValue: "Working",
                    })}
                  </button>
                </div>

                {!isDefault && (
                  <button
                    type="button"
                    onClick={resetPrefs}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-2 hover:text-text hover:border-line-strong transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t("settings.advanced.overlay.reset", {
                      defaultValue: "Reset",
                    })}
                  </button>
                )}
              </div>

              <div
                className="relative flex min-h-[68px] items-center justify-center rounded-xl border border-line/70 px-3 py-3 overflow-hidden"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 20%, rgba(28, 156, 240, 0.14), transparent 55%), radial-gradient(circle at 82% 80%, rgba(34, 197, 94, 0.12), transparent 52%)",
                }}
              >
                <div
                  className="inline-flex items-center gap-[7px]"
                  style={{ opacity: prefs.opacity / 100 }}
                >
                  <div
                    className="inline-flex items-center justify-between px-3 transition-all duration-300"
                    style={{
                      width: previewWidth,
                      height: previewHeight,
                      borderRadius: previewRadius,
                      background: previewSurface,
                      color: previewInk,
                      border: `1px solid ${previewRim}`,
                      backdropFilter: preset.blur ? "blur(16px)" : undefined,
                      boxShadow: prefs.voiceGlow
                        ? `0 8px 20px -6px rgba(0,0,0,0.34), 0 0 18px -4px ${previewGlow}`
                        : "0 8px 20px -6px rgba(0,0,0,0.34)",
                    }}
                  >
                    {previewMode === "working" ? (
                      <>
                        <span
                          className="h-[16px] w-[16px] shrink-0 rounded-full border-2 border-current/25 animate-spin"
                          style={{ borderTopColor: previewAccent }}
                        />
                        <span className="text-[12px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                          {t("overlay.transcribing")}
                        </span>
                        <span className="w-[14px]" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        {prefs.showStatusDot ? (
                          <span
                            className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-transform duration-150"
                            style={{
                              borderColor: previewAccent,
                              transform: `scale(${(1 + animAmp(0) * 0.16).toFixed(2)})`,
                            }}
                          >
                            <span
                              className="h-[7px] w-[7px] rounded-full"
                              style={{ backgroundColor: previewAccent }}
                            />
                          </span>
                        ) : (
                          <span className="w-[8px]" aria-hidden="true" />
                        )}

                        <span className="flex items-center justify-center gap-[2.5px] h-4 flex-1">
                          {prefs.waveform === "pulse" ? (
                            <span
                              className="h-[4px] w-7 rounded-full transition-transform duration-150"
                              style={{
                                backgroundColor: previewAccent,
                                transform: `scaleX(${(0.65 + animAmp(1) * 0.75).toFixed(2)})`,
                              }}
                            />
                          ) : prefs.waveform === "wave" ? (
                            <svg
                              width="48"
                              height="16"
                              viewBox="0 0 48 16"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d={`M2 8 Q10 ${(8 - animAmp(0) * 6).toFixed(1)} 16 8 T30 8 T46 8`}
                                stroke={previewAccent}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                              />
                              <path
                                d={`M2 8 Q10 ${(8 + animAmp(2) * 4.5).toFixed(1)} 16 8 T30 8 T46 8`}
                                stroke={previewInk}
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                opacity="0.45"
                              />
                            </svg>
                          ) : prefs.waveform === "dots" ? (
                            BASE_DOTS.map((base, i) => {
                              const amp = base * animAmp(i);
                              const size = Math.max(3, 3 + amp * 7.5);
                              return (
                                <span
                                  key={i}
                                  className="rounded-full transition-all duration-150"
                                  style={{
                                    width: 3.5,
                                    height: size,
                                    backgroundColor: previewInk,
                                    opacity: 0.4 + amp * 0.6,
                                  }}
                                />
                              );
                            })
                          ) : (
                            BASE_BARS.map((base, i) => {
                              const amp = base * animAmp(i);
                              return (
                                <span
                                  key={i}
                                  className="rounded-full transition-all duration-150"
                                  style={{
                                    width: 2.25,
                                    height: Math.max(3, 3 + amp * 13),
                                    backgroundColor: previewInk,
                                    opacity: 0.45 + amp * 0.55,
                                  }}
                                />
                              );
                            })
                          )}
                        </span>

                        {prefs.showStatusDot ? (
                          <span className="w-[18px]" aria-hidden="true" />
                        ) : (
                          <span className="w-[8px]" aria-hidden="true" />
                        )}
                      </>
                    )}
                  </div>

                  {prefs.showCancel && (
                    <div
                      className="flex shrink-0 items-center justify-center transition-all duration-300"
                      style={{
                        width: previewHeight,
                        height: previewHeight,
                        borderRadius: previewRadius,
                        background: previewSurface,
                        color: previewInk,
                        border: `1px solid ${previewRim}`,
                        backdropFilter: preset.blur ? "blur(16px)" : undefined,
                        boxShadow: "0 8px 20px -6px rgba(0,0,0,0.34)",
                      }}
                    >
                      <span
                        className="flex h-[20px] w-[20px] items-center justify-center rounded-full text-[11px] font-semibold leading-none opacity-80"
                        style={{
                          backgroundColor: "rgba(128,128,128,0.18)",
                        }}
                      >
                        ×
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Curated Theme Preset Cards */}
              <div className="grid grid-cols-3 lg:grid-cols-6 gap-1.5">
                {PILL_PRESET_LIST.map((p) => {
                  const active = prefs.preset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPreset(p.id)}
                      aria-pressed={active}
                      className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-1.5 py-2 text-[10.5px] font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary ${
                        active
                          ? "border-logo-primary bg-secondary-container text-on-secondary-container"
                          : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-text"
                      }`}
                    >
                      <span
                        className="flex h-4 w-7 items-center justify-center rounded-full border border-white/20 shadow-xs"
                        style={{ background: p.swatchSurface }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: p.swatchInk }}
                        />
                      </span>
                      <span className="truncate">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <SettingContainer
              title={t("settings.advanced.overlay.position.title")}
              description={t("settings.advanced.overlay.position.description")}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Dropdown
                options={positionOptions}
                selectedValue={selectedPosition}
                onSelect={(value) =>
                  updateSetting("overlay_position", value as OverlayPosition)
                }
                disabled={isUpdating("overlay_position")}
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.size.title", {
                defaultValue: "Pill Size",
              })}
              description={t("settings.advanced.overlay.size.description", {
                defaultValue:
                  "Adjust the resting length and height of the floating dictation pill.",
              })}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Dropdown
                options={sizeOptions}
                selectedValue={prefs.size}
                onSelect={(value) => updatePrefs({ size: value as PillSize })}
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.shape.title", {
                defaultValue: "Corner Shape",
              })}
              description={t("settings.advanced.overlay.shape.description", {
                defaultValue:
                  "Switch between a rounded capsule pill and a crisp squircle.",
              })}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Dropdown
                options={shapeOptions}
                selectedValue={prefs.shape}
                onSelect={(value) => updatePrefs({ shape: value as PillShape })}
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.waveform.title", {
                defaultValue: "Voice Visualizer",
              })}
              description={t("settings.advanced.overlay.waveform.description", {
                defaultValue:
                  "Choose how the floating pill reacts to your voice while recording.",
              })}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Dropdown
                options={waveformOptions}
                selectedValue={prefs.waveform}
                onSelect={(value) =>
                  updatePrefs({ waveform: value as PillWaveform })
                }
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.accent.title", {
                defaultValue: "Accent Color",
              })}
              description={t("settings.advanced.overlay.accent.description", {
                defaultValue:
                  "Pick the color for the live breathing ring, glow, and streaming caret.",
              })}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <div className="flex flex-wrap items-center gap-1.5 max-w-full">
                {ACCENT_OPTIONS.map((opt) => {
                  const active = prefs.accent === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updatePrefs({ accent: opt.value })}
                      title={opt.label}
                      aria-label={opt.label}
                      aria-pressed={active}
                      className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary ${
                        active
                          ? "border-logo-primary scale-105 bg-secondary-container"
                          : "border-line bg-surface hover:border-line-strong"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: opt.dot }}
                      />
                    </button>
                  );
                })}
              </div>
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.motion.title", {
                defaultValue: "Animation Feel",
              })}
              description={t("settings.advanced.overlay.motion.description", {
                defaultValue:
                  "Tune how fast the liquid pill opens, splits, and merges closed.",
              })}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Dropdown
                options={motionOptions}
                selectedValue={prefs.motion}
                onSelect={(value) =>
                  updatePrefs({ motion: value as PillMotion })
                }
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.opacity.title", {
                defaultValue: "Pill Opacity",
              })}
              description={t("settings.advanced.overlay.opacity.description", {
                defaultValue:
                  "Keep the pill solid or lightly translucent over your workspace.",
              })}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <div className="inline-flex items-center rounded-full border border-line bg-surface p-0.5 text-[11px] font-medium">
                {OPACITY_OPTIONS.map((val) => {
                  const active = prefs.opacity === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updatePrefs({ opacity: val })}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 tabular-nums transition-colors ${
                        active
                          ? "bg-background text-text shadow-xs"
                          : "text-ink-3 hover:text-text"
                      }`}
                    >
                      {val}
                      {"%"}
                    </button>
                  );
                })}
              </div>
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.voiceGlow.title", {
                defaultValue: "Voice-Reactive Glow",
              })}
              description={t(
                "settings.advanced.overlay.voiceGlow.description",
                {
                  defaultValue:
                    "Subtle ambient accent aura that breathes softly as you speak.",
                },
              )}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Switch
                checked={prefs.voiceGlow}
                onChange={(checked) => updatePrefs({ voiceGlow: checked })}
                ariaLabel={t("settings.advanced.overlay.voiceGlow.title", {
                  defaultValue: "Voice-Reactive Glow",
                })}
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.showStatusDot.title", {
                defaultValue: "Show Status Dot",
              })}
              description={t(
                "settings.advanced.overlay.showStatusDot.description",
                {
                  defaultValue:
                    "Show the voice-breathing indicator ring on the left side of the pill.",
                },
              )}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Switch
                checked={prefs.showStatusDot}
                onChange={(checked) => updatePrefs({ showStatusDot: checked })}
                ariaLabel={t("settings.advanced.overlay.showStatusDot.title", {
                  defaultValue: "Show Status Dot",
                })}
              />
            </SettingContainer>

            <SettingContainer
              title={t("settings.advanced.overlay.showCancel.title", {
                defaultValue: "Show Cancel Button",
              })}
              description={t(
                "settings.advanced.overlay.showCancel.description",
                {
                  defaultValue:
                    "Display the detached liquid cancel circle beside the pill during dictation.",
                },
              )}
              descriptionMode={descriptionMode}
              grouped={grouped}
            >
              <Switch
                checked={prefs.showCancel}
                onChange={(checked) => updatePrefs({ showCancel: checked })}
                ariaLabel={t("settings.advanced.overlay.showCancel.title", {
                  defaultValue: "Show Cancel Button",
                })}
              />
            </SettingContainer>
          </>
        )}
      </>
    );
  },
);
