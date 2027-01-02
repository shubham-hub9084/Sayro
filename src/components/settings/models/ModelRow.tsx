import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Check,
  Download,
  Gauge,
  Globe,
  Languages,
  Loader2,
  Lock,
  Radio as RadioWave,
  Sparkles,
  Trash2,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { SpeedBars, speedLevel } from "@/components/shared/SpeedBars";
import { formatModelSize } from "@/lib/utils/format";
import { errorFor, type Grade, type PickRole } from "@/lib/models/catalog";
import { catalog } from "@/lib/models/sayroCatalog";
import { useModelStore } from "@/stores/modelStore";
import { useModelsLocked } from "@/stores/transcriptionJobsStore";
import {
  cancelDownload,
  pickModel,
  useIsTarget,
  usePlace,
  type Entry,
  type Facts,
} from "./modelEntries";

interface ModelRowProps {
  entry: Entry;
  facts: Facts;
  /** True for installed rows rendered inside a `role="radiogroup"`. */
  selectable?: boolean;
}

const ROLE_META: Record<
  PickRole,
  { key: string; fallback: string; className: string; icon: React.ReactNode }
> = {
  pick: {
    key: "modelTable.roles.recommended",
    fallback: "Recommended",
    className:
      "bg-logo-primary/15 text-logo-primary border border-logo-primary/30",
    icon: <Sparkles className="size-[11px]" aria-hidden="true" />,
  },
  faster: {
    key: "modelTable.roles.faster",
    fallback: "Faster",
    className:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30",
    icon: <Zap className="size-[11px]" aria-hidden="true" />,
  },
  accurate: {
    key: "modelTable.roles.accurate",
    fallback: "Most accurate",
    className:
      "bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30",
    icon: <Sparkles className="size-[11px]" aria-hidden="true" />,
  },
};

function toneForLetter(letter: Grade["letter"]): {
  bar: string;
  chip: string;
  text: string;
} {
  switch (letter) {
    case "A":
      return {
        bar: "bg-emerald-500",
        chip: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
        text: "text-emerald-600 dark:text-emerald-400",
      };
    case "B":
      return {
        bar: "bg-sky-500",
        chip: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
        text: "text-sky-600 dark:text-sky-400",
      };
    case "C":
      return {
        bar: "bg-amber-500",
        chip: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
        text: "text-amber-600 dark:text-amber-400",
      };
    case "D":
    case "F":
      return {
        bar: "bg-rose-500",
        chip: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25",
        text: "text-rose-600 dark:text-rose-400",
      };
    default:
      return {
        bar: "bg-line",
        chip: "bg-wash text-ink-3 border-line",
        text: "text-ink-3",
      };
  }
}

function accuracyPercent(errorPct: number | undefined): number | undefined {
  if (errorPct == null) return undefined;
  return Math.max(0, Math.min(100, 100 - errorPct));
}

function accuracyBarWidth(errorPct: number | undefined): number {
  if (errorPct == null) return 0;
  // Visually emphasize differences in the real 70–100% accuracy range.
  return Math.max(12, Math.min(100, Math.round(100 - errorPct * 2.8)));
}

/** Modern Offline Engine card showing EN/HI Error, Speed (×RT), and Capabilities. */
export const ModelRow: React.FC<ModelRowProps> = ({
  entry,
  facts,
  selectable = false,
}) => {
  const { t } = useTranslation();
  const place = usePlace(entry.id);
  const target = useIsTarget(entry.id);
  const locked = useModelsLocked();
  const percent = useModelStore(
    (s) => s.downloadProgress[entry.id]?.percentage ?? 0,
  );
  const [asking, setAsking] = useState(false);
  const [told, setTold] = useState(false);
  const askRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!locked) setTold(false);
  }, [locked]);

  useEffect(() => {
    if (asking) askRef.current?.querySelector("button")?.focus();
  }, [asking]);

  const onDisk = place === "active" || place === "ready" || place === "loading";
  const on = place === "active";
  const deletable = onDisk && !(locked && on);
  const inert = locked && place === "ready";
  const download =
    place === "downloading" || place === "checking"
      ? { state: place, percent }
      : null;

  const size = entry.sizeMb > 0 ? formatModelSize(entry.sizeMb) : "—";
  const role = facts.roleOf(entry.model);
  const roleMeta = role ? ROLE_META[role] : null;
  const missingHindi = facts.missing(entry.model).includes("hi");
  const enGrade = facts.grade(entry.model, "en");
  const hiGrade = facts.grade(entry.model, "hi");
  const enError = entry.model ? errorFor(entry.model, "en") : undefined;
  const hiError = entry.model ? errorFor(entry.model, "hi") : undefined;

  const perf = entry.model
    ? catalog.data.results[entry.model.id]?.performance
    : undefined;
  const rtFactor =
    facts.tier === "accelerated"
      ? (perf?.accelerated ?? perf?.cpu)
      : (perf?.cpu ?? perf?.accelerated);
  const wait = facts.wait(entry.model);
  const level = speedLevel(wait);

  const act = () => {
    if (asking || on || place === "loading") return;
    if (inert) {
      setTold(true);
      return;
    }
    pickModel(entry.id);
  };

  const statusText =
    (locked && on) || (told && inert)
      ? t("modelSelector.lockedWhileTranscribing")
      : place === "loading"
        ? t("settings.models.loading")
        : place === "checking"
          ? t("onboarding.download.checking")
          : place === "downloading"
            ? target && !locked
              ? t("settings.models.downloadingThenUse", {
                  percent: Math.round(percent),
                  total: size,
                })
              : t("modelTable.downloadingLine", {
                  percent: Math.round(percent),
                  total: size,
                })
            : null;

  const enAccuracy = accuracyPercent(enError);
  const hiAccuracy = accuracyPercent(hiError);
  const enTone = toneForLetter(enGrade.letter);
  const hiTone = toneForLetter(hiGrade.letter);

  const speedLabel =
    rtFactor != null
      ? `${rtFactor >= 10 ? rtFactor.toFixed(0) : rtFactor.toFixed(1)}× RT`
      : t("modelTable.speedUntested", { defaultValue: "Untimed" });

  return (
    <div
      role={selectable ? "radio" : "button"}
      aria-checked={selectable ? on : undefined}
      aria-disabled={inert || undefined}
      tabIndex={0}
      data-row={entry.id}
      onClick={act}
      onKeyDown={(e) => {
        if (e.key === "Escape" && asking) {
          e.preventDefault();
          e.stopPropagation();
          setAsking(false);
          (e.currentTarget as HTMLElement).focus();
          return;
        }
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          act();
        } else if ((e.key === "Delete" || e.key === "Backspace") && deletable) {
          e.preventDefault();
          setAsking(true);
        }
      }}
      className={`group relative overflow-hidden rounded-[12px] border p-[14px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60 ${
        on
          ? "border-logo-primary/50 bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_20px_-6px_rgba(0,113,227,0.18)] ring-1 ring-logo-primary/20 dark:bg-logo-primary/[0.05] dark:shadow-none"
          : asking
            ? "border-rose-500/40 bg-rose-500/[0.05]"
            : inert
              ? "cursor-default border-line bg-surface/60"
              : "cursor-pointer border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-line-strong hover:shadow-[0_4px_14px_-4px_rgba(0,0,0,0.08)] dark:shadow-none dark:hover:bg-wash/60 dark:hover:shadow-none"
      }`}
    >
      {/* Top row: status mark, full untruncated name + badges, size & action */}
      <div className="flex flex-wrap items-start justify-between gap-x-[12px] gap-y-[8px]">
        <div className="flex min-w-0 flex-1 items-start gap-[11px]">
          <span
            className={`mt-[2px] grid size-[26px] shrink-0 place-items-center rounded-full transition-colors ${
              on
                ? "bg-logo-primary text-white"
                : place === "ready"
                  ? "border border-line-strong bg-background text-ink-3 group-hover:border-logo-primary/50 group-hover:text-logo-primary"
                  : download
                    ? "border border-logo-primary/40 bg-logo-primary/10 text-logo-primary"
                    : "border border-line bg-background text-ink-3 group-hover:border-logo-primary/50 group-hover:text-logo-primary"
            }`}
          >
            {on ? (
              <Check className="size-[14px] stroke-[2.6]" aria-hidden="true" />
            ) : place === "loading" || place === "checking" ? (
              <Loader2
                className="size-[14px] animate-spin"
                aria-hidden="true"
              />
            ) : download ? (
              <span className="text-[9.5px] font-bold tabular-nums leading-none">
                {Math.round(percent)}
              </span>
            ) : place === "ready" ? (
              <span className="size-[8px] rounded-full bg-current opacity-40 group-hover:opacity-100" />
            ) : (
              <Download className="size-[13px]" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-[6px]">
              <h3 className="text-[14.5px] font-semibold leading-[1.3] tracking-[-0.015em] text-text">
                {entry.name}
              </h3>
              {on && (
                <span className="inline-flex items-center gap-[4px] rounded-full bg-logo-primary/15 px-[7px] py-[2px] text-[10px] font-semibold uppercase tracking-[0.04em] text-logo-primary">
                  <span className="size-[5px] rounded-full bg-logo-primary" />
                  {t("settings.models.activeBadge", { defaultValue: "Active" })}
                </span>
              )}
              {roleMeta && !on && (
                <span
                  className={`inline-flex items-center gap-[4px] rounded-full px-[7px] py-[2px] text-[10px] font-semibold leading-none ${roleMeta.className}`}
                >
                  {roleMeta.icon}
                  {t(roleMeta.key, { defaultValue: roleMeta.fallback })}
                </span>
              )}
              {entry.kind === "custom" && (
                <span className="rounded-full border border-line-strong bg-background px-[7px] py-[2px] text-[10px] font-semibold text-ink-2">
                  {t("modelSelector.custom")}
                </span>
              )}
              {entry.kind === "legacy" && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-[7px] py-[2px] text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                  {t("onboarding.migration.oldFormat")}
                </span>
              )}
            </div>
            <p
              className={`mt-[3px] text-[12px] leading-[1.45] ${
                statusText ? "font-medium text-logo-primary" : "text-ink-3"
              }`}
            >
              {statusText ??
                (entry.kind === "custom"
                  ? t("modelTable.customLine")
                  : entry.kind === "legacy"
                    ? t("modelTable.legacyLine")
                    : entry.description)}
            </p>
          </div>
        </div>

        {/* Right: size pill + action */}
        <div className="flex shrink-0 items-center gap-[6px]">
          <span className="inline-flex h-[26px] items-center gap-[4px] rounded-full border border-line bg-background px-[9px] text-[11px] font-medium tabular-nums text-ink-2">
            {size}
            {entry.quant && (
              <span className="text-[10px] text-ink-3">· {entry.quant}</span>
            )}
          </span>

          {download ? (
            <Tooltip
              text={t("settings.models.cancelDownload", { name: entry.name })}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cancelDownload(entry.id);
                }}
                aria-label={t("settings.models.cancelDownload", {
                  name: entry.name,
                })}
                className="grid size-[26px] cursor-pointer place-items-center rounded-full border border-line bg-background text-ink-3 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60"
              >
                <X className="size-[13px]" aria-hidden="true" />
              </button>
            </Tooltip>
          ) : deletable ? (
            <Tooltip
              text={t("settings.models.deleteModel", { name: entry.name })}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAsking(true);
                }}
                aria-label={t("settings.models.deleteModel", {
                  name: entry.name,
                })}
                className="grid size-[26px] cursor-pointer place-items-center rounded-full border border-line bg-background text-ink-3 opacity-70 transition-all hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60"
              >
                <Trash2 className="size-[13px]" aria-hidden="true" />
              </button>
            </Tooltip>
          ) : locked && on ? (
            <span className="grid size-[26px] place-items-center rounded-full border border-line bg-background text-ink-3">
              <Lock className="size-[12px]" aria-hidden="true" />
            </span>
          ) : (
            <span className="inline-flex h-[26px] items-center gap-[5px] rounded-full bg-logo-primary px-[10px] text-[11px] font-semibold text-white transition-transform duration-150 group-hover:scale-[1.02]">
              <Download className="size-[11px]" aria-hidden="true" />
              {t("settings.models.download", { defaultValue: "Get" })}
            </span>
          )}
        </div>
      </div>

      {/* Delete confirmation banner OR 4-tile modern telemetry grid */}
      {asking ? (
        <div
          ref={askRef}
          className="mt-[12px] flex flex-wrap items-center justify-between gap-[10px] rounded-[10px] border border-rose-500/30 bg-rose-500/[0.08] px-[12px] py-[9px]"
        >
          <span className="text-[12px] font-medium text-text">
            {t(
              on
                ? "settings.models.deleteAskActive"
                : "settings.models.deleteAsk",
              { name: entry.name, size },
            )}
          </span>
          <span className="flex items-center gap-[6px]">
            <Button
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setAsking(false);
              }}
            >
              {t("settings.models.cancel")}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setAsking(false);
                void useModelStore.getState().deleteModel(entry.id);
              }}
            >
              {t("common.delete")}
            </Button>
          </span>
        </div>
      ) : (
        <div className="mt-[12px] grid grid-cols-2 gap-y-[10px] border-t border-line/70 pt-[10px] sm:grid-cols-4 sm:divide-x sm:divide-line/60">
          {/* Metric 1: English accuracy */}
          <Tooltip
            title={t("settings.models.metricEnTipTitle", {
              defaultValue: "English (FLEURS test · Q8_0)",
            })}
            text={
              enError != null
                ? t("settings.models.metricWerTip", {
                    wer: enError.toFixed(2),
                    defaultValue:
                      "Measured Word Error Rate: {{wer}}% (lower error = higher accuracy). Results vary on accents and noise.",
                  })
                : t("settings.models.metricUnratedTip", {
                    defaultValue: "Not benchmarked on this dataset.",
                  })
            }
          >
            <div className="flex flex-col justify-between pe-[10px]">
              <div className="flex items-center justify-between gap-[4px]">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-3">
                  {t("settings.models.metricEn", {
                    defaultValue: "English",
                  })}
                </span>
                <span
                  className={`inline-flex h-[17px] items-center rounded-[5px] border px-[5px] text-[10px] font-bold leading-none ${enTone.chip}`}
                >
                  {enGrade.label}
                </span>
              </div>
              <div className="mt-[4px] flex items-baseline justify-between gap-[4px]">
                <span
                  className={`text-[13px] font-semibold tabular-nums ${enTone.text}`}
                >
                  {enAccuracy != null ? `${enAccuracy.toFixed(1)}%` : "—"}
                </span>
                <span className="text-[9.5px] text-ink-3">
                  {enAccuracy != null
                    ? t("settings.models.metricAccurate", {
                        defaultValue: "accurate",
                      })
                    : t("settings.models.metricUnrated", {
                        defaultValue: "N/A",
                      })}
                </span>
              </div>
              <div className="mt-[5px] h-[3px] w-full overflow-hidden rounded-full bg-line/70">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${enTone.bar}`}
                  style={{ width: `${accuracyBarWidth(enError)}%` }}
                />
              </div>
            </div>
          </Tooltip>

          {/* Metric 2: Hindi accuracy */}
          <Tooltip
            title={t("settings.models.metricHiTipTitle", {
              defaultValue: "Hindi (FLEURS test · Q8_0)",
            })}
            text={
              missingHindi
                ? t("settings.models.metricHiUnsupportedTip", {
                    defaultValue: "This model only supports English.",
                  })
                : hiError != null
                  ? t("settings.models.metricWerTip", {
                      wer: hiError.toFixed(2),
                      defaultValue:
                        "Measured Word Error Rate: {{wer}}% (lower error = higher accuracy). Results vary on accents and noise.",
                    })
                  : t("settings.models.metricUnratedTip", {
                      defaultValue: "Not benchmarked on this dataset.",
                    })
            }
          >
            <div className="flex flex-col justify-between ps-[10px] sm:px-[10px]">
              <div className="flex items-center justify-between gap-[4px]">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-3">
                  {t("settings.models.metricHi", {
                    defaultValue: "Hindi",
                  })}
                </span>
                {!missingHindi && (
                  <span
                    className={`inline-flex h-[17px] items-center rounded-[5px] border px-[5px] text-[10px] font-bold leading-none ${hiTone.chip}`}
                  >
                    {hiGrade.label}
                  </span>
                )}
              </div>
              {missingHindi ? (
                <div className="mt-[6px] flex flex-1 items-center">
                  <span className="text-[11.5px] font-medium text-ink-3">
                    {t("settings.models.notSupported", {
                      defaultValue: "Not supported",
                    })}
                  </span>
                </div>
              ) : (
                <>
                  <div className="mt-[4px] flex items-baseline justify-between gap-[4px]">
                    <span
                      className={`text-[13px] font-semibold tabular-nums ${hiTone.text}`}
                    >
                      {hiAccuracy != null ? `${hiAccuracy.toFixed(1)}%` : "—"}
                    </span>
                    <span className="text-[9.5px] text-ink-3">
                      {hiAccuracy != null
                        ? t("settings.models.metricAccurate", {
                            defaultValue: "accurate",
                          })
                        : t("settings.models.metricUnrated", {
                            defaultValue: "N/A",
                          })}
                    </span>
                  </div>
                  <div className="mt-[5px] h-[3px] w-full overflow-hidden rounded-full bg-line/70">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${hiTone.bar}`}
                      style={{ width: `${accuracyBarWidth(hiError)}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          </Tooltip>

          {/* Metric 3: Speed */}
          <Tooltip
            title={t("settings.models.speedTipTitle", {
              defaultValue: "Reference speed (Q8_0)",
            })}
            text={t("settings.models.speedTipText", {
              defaultValue:
                "Benchmarked on Ryzen 4750U (Vulkan GPU / CPU). Higher × RT is faster than real-time; actual speed depends on your hardware.",
            })}
          >
            <div className="flex flex-col justify-between pe-[10px] sm:px-[10px]">
              <div className="flex items-center justify-between gap-[4px]">
                <span className="inline-flex items-center gap-[3px] text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-3">
                  <Gauge className="size-[10px]" aria-hidden="true" />
                  {t("modelTable.speed")}
                </span>
                <SpeedBars level={level} className="h-[11px]!" />
              </div>
              <div className="mt-[4px] flex items-baseline justify-between gap-[4px]">
                <span className="text-[13px] font-semibold tabular-nums text-text">
                  {speedLabel}
                </span>
              </div>
              <span className="mt-[2px] text-[9.5px] text-ink-3">
                {facts.tier === "accelerated"
                  ? t("settings.models.gpuSpeed", {
                      defaultValue: "GPU / Fast",
                    })
                  : t("settings.models.cpuSpeed", { defaultValue: "CPU mode" })}
              </span>
            </div>
          </Tooltip>

          {/* Metric 4: Capabilities */}
          <div className="flex flex-col justify-between ps-[10px]">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-3">
              {t("settings.models.capabilities", {
                defaultValue: "Capabilities",
              })}
            </span>
            <div className="mt-[5px] flex flex-wrap gap-[4px]">
              <span className="inline-flex items-center gap-[3px] rounded-[6px] border border-line bg-wash/70 px-[5.5px] py-[2px] text-[10px] font-medium text-ink-2">
                <Globe className="size-[9.5px] shrink-0" aria-hidden="true" />
                {missingHindi
                  ? t("settings.models.capEn", { defaultValue: "EN" })
                  : t("settings.models.capEnHi", { defaultValue: "EN+HI" })}
              </span>
              {entry.streaming && (
                <span className="inline-flex items-center gap-[3px] rounded-[6px] border border-logo-primary/30 bg-logo-primary/10 px-[5.5px] py-[2px] text-[10px] font-medium text-logo-primary">
                  <RadioWave
                    className="size-[9.5px] shrink-0"
                    aria-hidden="true"
                  />
                  {t("settings.models.capLive", { defaultValue: "Live" })}
                </span>
              )}
              {entry.translate && (
                <span className="inline-flex items-center gap-[3px] rounded-[6px] border border-violet-500/30 bg-violet-500/10 px-[5.5px] py-[2px] text-[10px] font-medium text-violet-600 dark:text-violet-400">
                  <Languages
                    className="size-[9.5px] shrink-0"
                    aria-hidden="true"
                  />
                  {t("settings.models.capTranslate", {
                    defaultValue: "Translate",
                  })}
                </span>
              )}
              {!entry.streaming && !entry.translate && (
                <span className="inline-flex items-center gap-[3px] rounded-[6px] border border-line bg-wash/70 px-[5.5px] py-[2px] text-[10px] font-medium text-ink-3">
                  <WifiOff
                    className="size-[9.5px] shrink-0"
                    aria-hidden="true"
                  />
                  {t("settings.models.capOffline", { defaultValue: "Offline" })}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Smooth bottom progress strip while downloading */}
      {download && (
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-line/60">
          <div
            className={`h-full bg-logo-primary transition-[width] duration-200 ${
              download.state === "checking" ? "w-full animate-pulse" : ""
            }`}
            style={
              download.state === "downloading"
                ? { width: `${Math.max(2, Math.min(100, download.percent))}%` }
                : undefined
            }
          />
        </div>
      )}
    </div>
  );
};
