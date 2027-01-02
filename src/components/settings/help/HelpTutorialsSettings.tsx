import React from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Play,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SayroVoiceOrb } from "@/components/shared/SayroVoiceOrb";
import { SectionPreviewStrip } from "@/components/onboarding/tour/TourVisuals";
import { useSettings } from "@/hooks/useSettings";
import { useOsType } from "@/hooks/useOsType";
import { keycapLabels } from "@/lib/utils/keyboard";
import {
  TOUR_SECTIONS,
  TOUR_STEPS,
  type TourSectionId,
} from "@/components/onboarding/tour/tourCatalog";
import {
  extractTourSnapshot,
  useTourStore,
} from "@/components/onboarding/tour/tourStore";

const SECTION_STYLE: Record<
  TourSectionId,
  {
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    bg: string;
  }
> = {
  models: {
    icon: Cpu,
    accent: "var(--guide-models)",
    bg: "var(--guide-models-bg)",
  },
  advanced: {
    icon: SlidersHorizontal,
    accent: "var(--guide-advanced)",
    bg: "var(--guide-advanced-bg)",
  },
  postprocessing: {
    icon: Wand2,
    accent: "var(--guide-post)",
    bg: "var(--guide-post-bg)",
  },
  general: {
    icon: Compass,
    accent: "var(--guide-general)",
    bg: "var(--guide-general-bg)",
  },
};

const TactileKeycaps: React.FC<{
  binding: string;
  osType: ReturnType<typeof useOsType>;
}> = ({ binding, osType }) => {
  const keys = keycapLabels(binding, osType);
  return (
    <span className="inline-flex items-center gap-1">
      {keys.map((label, idx) => (
        <React.Fragment key={`${label}-${idx}`}>
          {idx > 0 && <span className="text-[10px] text-ink-3">+</span>}
          <kbd className="inline-flex items-center justify-center rounded-[7px] border border-line-strong bg-background px-2 py-0.5 font-mono text-[10.5px] font-semibold leading-none text-text shadow-[0_2px_0_0_var(--color-line)]">
            {label}
          </kbd>
        </React.Fragment>
      ))}
    </span>
  );
};

export const HelpTutorialsSettings: React.FC = () => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const osType = useOsType();
  const { status, visitedStepIds, completedSections, startTour, openWelcome } =
    useTourStore();

  const launchTour = (filter: "all" | TourSectionId) => {
    const snap = settings ? extractTourSnapshot(settings) : null;
    startTour(filter, snap);
  };

  const totalSteps = TOUR_STEPS.length;
  const exploredCount = Math.min(visitedStepIds.length, totalSteps);
  const progressPct =
    totalSteps > 0 ? Math.round((exploredCount / totalSteps) * 100) : 0;

  // Circular SVG ring math around the 44px Voice Orb
  const ringSize = 62;
  const strokeW = 2.5;
  const radius = (ringSize - strokeW) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progressPct / 100) * circumference;

  const statusLabel =
    status === "completed"
      ? t("tour.help.statusCompleted", { defaultValue: "Completed" })
      : status === "active"
        ? t("tour.help.statusActive", { defaultValue: "In Progress" })
        : t("tour.help.statusNew", { defaultValue: "Ready" });

  const statusDot =
    status === "completed"
      ? "bg-[var(--guide-post)]"
      : status === "active"
        ? "bg-[var(--guide-models)] animate-pulse"
        : "bg-ink-3";

  const transcribeBinding =
    settings?.bindings?.transcribe?.current_binding || "ctrl+space";
  const cancelBinding = settings?.bindings?.cancel?.current_binding || "escape";
  const activationMode = settings?.shortcut_activation ?? "hold_or_toggle";
  const modePill =
    activationMode === "push_to_talk"
      ? t("tour.help.modeHold", { defaultValue: "Hold" })
      : activationMode === "toggle"
        ? t("tour.help.modeTap", { defaultValue: "Tap" })
        : t("tour.help.modeHoldOrTap", { defaultValue: "Hold / Tap" });

  const primaryCtaLabel =
    status === "active" && exploredCount > 0 && exploredCount < totalSteps
      ? t("tour.help.resumeTour", { defaultValue: "Resume" })
      : status === "completed"
        ? t("tour.help.restartTour", { defaultValue: "Replay" })
        : t("tour.help.startFullTour", { defaultValue: "Start Tour" });

  return (
    <div className="max-w-3xl w-full mx-auto space-y-4 pb-2">
      {/* Header */}
      <div
        className="help-enter flex items-end justify-between gap-3"
        style={{ "--stagger": 0 } as React.CSSProperties}
      >
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-logo-primary">
            <Sparkles className="h-3 w-3" />
            {t("tour.help.eyebrow", { defaultValue: "Interactive Guides" })}
          </div>
          <h1 className="text-[24px] font-semibold leading-[28px] tracking-[-0.45px] text-text">
            {t("sidebar.tutorials", { defaultValue: "Help & Tutorials" })}
          </h1>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-2 tabular-nums">
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
          {exploredCount}/{totalSteps}
        </span>
      </div>

      {/* Flagship Studio Hero Card */}
      <div
        className="help-enter help-hero rounded-2xl border border-line p-4 space-y-3.5"
        style={{ "--stagger": 1 } as React.CSSProperties}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Voice Orb framed inside live animated SVG Progress Ring */}
            <div
              className="relative flex items-center justify-center shrink-0"
              style={{ width: ringSize, height: ringSize }}
            >
              <svg
                width={ringSize}
                height={ringSize}
                className="absolute inset-0 -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="var(--color-surface-highest)"
                  strokeWidth={strokeW}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="var(--color-logo-primary)"
                  strokeWidth={strokeW}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-700 ease-out"
                />
              </svg>
              <SayroVoiceOrb
                size={40}
                mode={status === "active" ? "listen" : "ambient"}
              />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-semibold tracking-[-0.2px] text-text leading-none">
                  {t("tour.help.mainCardTitle", {
                    defaultValue: "Product Tour",
                  })}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container border border-logo-primary/25 px-2 py-0.5 text-[10px] font-semibold text-on-secondary-container leading-none">
                  {statusLabel}
                </span>
              </div>
              <div className="text-[11.5px] font-medium text-ink-3 tabular-nums">
                {t("tour.help.progressSummary", {
                  progress: progressPct,
                  defaultValue: "{{progress}}% · 4 guides · ~3 min",
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={openWelcome}
              className="rounded-full"
            >
              {t("tour.help.showWelcome", { defaultValue: "Welcome" })}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => launchTour("all")}
              className="help-sheen-btn rounded-full"
            >
              <Play className="h-3 w-3 fill-current" />
              {primaryCtaLabel}
            </Button>
          </div>
        </div>

        {/* Sleek Shimmer Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-highest/80">
          <div
            className="help-progress-fill h-full rounded-full bg-logo-primary"
            style={{
              width: `${Math.max(progressPct, status === "active" ? 6 : 0)}%`,
            }}
          />
        </div>
      </div>

      {/* 2×2 Studio Visual Guide Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {TOUR_SECTIONS.map((sec, idx) => {
          const style = SECTION_STYLE[sec.id];
          const Icon = style.icon;
          const isDone = completedSections.includes(sec.id);
          const stepCount = TOUR_STEPS.filter(
            (s) => s.section === sec.id,
          ).length;

          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => launchTour(sec.id)}
              style={
                {
                  "--stagger": idx + 2,
                  "--card-accent": style.accent,
                  "--card-accent-bg": style.bg,
                } as React.CSSProperties
              }
              className="help-enter help-guide-card group text-start rounded-2xl border border-line p-3.5 space-y-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                    style={{
                      backgroundColor: style.bg,
                      color: style.accent,
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold tracking-[-0.1px] text-text truncate leading-tight">
                      {sec.label}
                    </div>
                    <div className="text-[10.5px] text-ink-3 tabular-nums">
                      {t("tour.help.stepCount", {
                        count: stepCount,
                        defaultValue: "{{count}} steps",
                      })}
                    </div>
                  </div>
                </div>

                {isDone ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: "var(--guide-post-bg)",
                      color: "var(--guide-post)",
                    }}
                  >
                    <CheckCircle2 className="h-3 w-3" />{" "}
                    {t("tour.help.doneBadge", { defaultValue: "Done" })}
                  </span>
                ) : (
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-3 transition-all duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                )}
              </div>

              <SectionPreviewStrip section={sec.id} />
            </button>
          );
        })}
      </div>

      {/* Floating Glass Hotkey Dock */}
      <div
        className="help-enter rounded-2xl border border-line bg-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11.5px]"
        style={
          {
            "--stagger": 6,
            boxShadow: "var(--help-specular), var(--help-card-shadow)",
          } as React.CSSProperties
        }
      >
        <div className="flex items-center gap-2">
          <span className="text-ink-3 font-medium">
            {t("tour.help.dictateLabel", { defaultValue: "Dictate" })}
          </span>
          <TactileKeycaps binding={transcribeBinding} osType={osType} />
        </div>
        <span aria-hidden="true" className="hidden sm:block h-4 w-px bg-line" />
        <div className="flex items-center gap-2">
          <span className="text-ink-3 font-medium">
            {t("tour.help.cancelLabel", { defaultValue: "Cancel" })}
          </span>
          <TactileKeycaps binding={cancelBinding} osType={osType} />
        </div>
        <span aria-hidden="true" className="hidden sm:block h-4 w-px bg-line" />
        <span
          className="rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold"
          style={{
            backgroundColor: "var(--guide-general-bg)",
            color: "var(--guide-general)",
            borderColor: "rgba(184, 132, 0, 0.28)",
          }}
        >
          {modePill}
        </span>
      </div>
    </div>
  );
};
