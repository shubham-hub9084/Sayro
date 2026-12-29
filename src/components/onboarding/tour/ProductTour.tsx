import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SayroVoiceOrb } from "@/components/shared/SayroVoiceOrb";
import type { SidebarSection } from "@/components/Sidebar";
import { useSettings } from "@/hooks/useSettings";
import { TOUR_SECTIONS, getStepsForSectionFilter } from "./tourCatalog";
import { useTourStore } from "./tourStore";
import { ModelTradeoffDemo } from "./ModelTradeoffDemo";
import { PostProcessSandbox } from "./PostProcessSandbox";
import { TourStepVisual } from "./TourVisuals";

const SHORT_SUMMARY: Record<string, { line: string; tip: string }> = {
  "models-overview": {
    line: "Filter by streaming, translation & speed.",
    tip: "Default: All models",
  },
  "models-local": {
    line: "Click a saved model to switch instantly.",
    tip: "Keep 1 active",
  },
  "models-catalog": {
    line: "Download verified offline speech models.",
    tip: "Parakeet V3",
  },
  "advanced-app-lifecycle": {
    line: "Stay ready in tray & free RAM when idle.",
    tip: "Unload: 5 min",
  },
  "advanced-overlay": {
    line: "Live floating pill confirms recording.",
    tip: "Minimal • Bottom",
  },
  "advanced-output": {
    line: "Pick how text pastes into any app.",
    tip: "Ctrl + V",
  },
  "advanced-transcription": {
    line: "Auto-trims silence & splits long audio.",
    tip: "VAD: On",
  },
  "advanced-experimental": {
    line: "Hardware acceleration with CPU fallback.",
    tip: "Auto GPU",
  },
  "post-cleanup": {
    line: "Strips fillers & adds punctuation offline.",
    tip: "All rules ON",
  },
  "post-custom-words": {
    line: "Fixes names, brands & jargon spelling.",
    tip: "Add 5–20 words",
  },
  "post-ai": {
    line: "AI polish online, offline fallback always.",
    tip: "Groq + Test",
  },
  "general-shortcuts": {
    line: "Global hotkey works in every app.",
    tip: "Ctrl + Space",
  },
  "general-activation": {
    line: "Hold for quick notes, tap for hands-free.",
    tip: "Auto mode",
  },
  "general-languages": {
    line: "Pick spoken languages to rank models.",
    tip: "Auto detect",
  },
  "general-sound": {
    line: "Choose mic, mute & chime volume.",
    tip: "Chimes: On",
  },
  "about-preferences": {
    line: "Switch theme, UI language & updates.",
    tip: "Auto updates",
  },
};

const SECTION_ACCENT: Record<string, string> = {
  models: "var(--guide-models)",
  advanced: "var(--guide-advanced)",
  postprocessing: "var(--guide-post)",
  general: "var(--guide-general)",
};

interface ProductTourProps {
  activeSection: SidebarSection;
  onSectionChange: (section: SidebarSection) => void;
}

interface TargetBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const ProductTour: React.FC<ProductTourProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const { t } = useTranslation();
  const { getSetting, updateSetting } = useSettings();
  const {
    sectionFilter,
    stepIndex,
    nextStep,
    prevStep,
    skipTour,
    restartTour,
    finishTour,
  } = useTourStore();

  const steps = getStepsForSectionFilter(sectionFilter);
  const currentStep = steps[stepIndex] ?? steps[0];
  const [targetBox, setTargetBox] = useState<TargetBox | null>(null);

  const experimentalEnabled = getSetting("experimental_enabled") ?? false;

  useEffect(() => {
    if (!currentStep) return;
    if (activeSection !== currentStep.targetSection) {
      onSectionChange(currentStep.targetSection);
    }
    if (currentStep.requiresExperimental && !experimentalEnabled) {
      void updateSetting("experimental_enabled", true);
    }
  }, [
    currentStep,
    activeSection,
    onSectionChange,
    experimentalEnabled,
    updateSetting,
  ]);

  useEffect(() => {
    if (!currentStep) return;

    let rafId = 0;
    const measure = () => {
      const el = document.querySelector<HTMLElement>(
        `[data-tour-id="${currentStep.targetId}"]`,
      );
      if (!el) {
        setTargetBox(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        setTargetBox(null);
        return;
      }
      setTargetBox({
        top: Math.max(8, rect.top - 4),
        left: Math.max(8, rect.left - 4),
        width: rect.width + 8,
        height: rect.height + 8,
      });
    };

    const timer = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-tour-id="${currentStep.targetId}"]`,
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      rafId = window.requestAnimationFrame(measure);
    }, 180);

    const onViewportChange = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    };

    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [currentStep, activeSection, experimentalEnabled]);

  if (!currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const visibleSections =
    sectionFilter === "all"
      ? TOUR_SECTIONS
      : TOUR_SECTIONS.filter((s) => s.id === sectionFilter);
  const currentSectionIdx = visibleSections.findIndex(
    (s) => s.id === currentStep.section,
  );
  const progressPct =
    steps.length > 0 ? Math.round(((stepIndex + 1) / steps.length) * 100) : 0;
  const accent = SECTION_ACCENT[currentStep.section] ?? "var(--color-logo-primary)";

  const copy = SHORT_SUMMARY[currentStep.id] ?? {
    line: currentStep.whatItDoes.split(".")[0] + ".",
    tip: currentStep.recommended,
  };

  return (
    <>
      {targetBox && (
        <div
          aria-hidden="true"
          className="tour-spotlight pointer-events-none fixed z-30 rounded-xl ring-2 ring-logo-primary"
          style={{
            top: targetBox.top,
            left: targetBox.left,
            width: targetBox.width,
            height: targetBox.height,
          }}
        />
      )}

      <aside
        role="region"
        aria-label={t("tour.panel.ariaLabel", {
          defaultValue: "Interactive Product Tour Guide",
        })}
        className="help-modal-spring fixed bottom-8 right-3 z-40 w-[320px] sm:w-[344px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-52px)] flex flex-col overflow-hidden rounded-3xl border border-line-strong bg-surface/95 backdrop-blur-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <SayroVoiceOrb size={20} mode="subtle" />
            <span className="text-[11px] font-semibold text-ink-2 tabular-nums">
              {stepIndex + 1} / {steps.length}
            </span>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={restartTour}
              aria-label="Restart"
              className="rounded-full p-1 text-ink-3 hover:bg-surface-high/70 hover:text-text transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={skipTour}
              aria-label="Close"
              className="rounded-full p-1 text-ink-3 hover:bg-surface-high/70 hover:text-text transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Segmented Progress Pills */}
        <div className="flex items-center gap-1 px-4 pb-2.5">
          {visibleSections.length > 1 ? (
            visibleSections.map((sec, idx) => {
              const isActive = sec.id === currentStep.section;
              const isDone = idx < currentSectionIdx;
              const secAccent = SECTION_ACCENT[sec.id] ?? "var(--color-logo-primary)";
              return (
                <div
                  key={sec.id}
                  className="flex-1 flex items-center justify-center gap-0.5 rounded-full py-0.5 text-[9.5px] font-semibold truncate border transition-all duration-300"
                  style={
                    isActive
                      ? {
                          backgroundColor: secAccent,
                          color: "#ffffff",
                          borderColor: secAccent,
                        }
                      : isDone
                        ? {
                            backgroundColor: "var(--guide-post-bg)",
                            color: "var(--guide-post)",
                            borderColor: "rgba(0, 184, 122, 0.3)",
                          }
                        : {
                            backgroundColor: "var(--color-background)",
                            color: "var(--color-ink-3)",
                            borderColor: "var(--color-line)",
                          }
                  }
                >
                  <span className="truncate">{sec.label}</span>
                  {isDone && <Check className="h-2.5 w-2.5 shrink-0" />}
                </div>
              );
            })
          ) : (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-highest">
              <div
                className="help-progress-fill h-full rounded-full"
                style={{ width: `${progressPct}%`, backgroundColor: accent }}
              />
            </div>
          )}
        </div>

        {/* Animated Step Body */}
        <div
          key={currentStep.id}
          className="tour-step-enter flex-1 overflow-y-auto px-4 pb-3 space-y-3"
        >
          {currentStep.demoKind === "post-process-sandbox" ? (
            <PostProcessSandbox />
          ) : currentStep.demoKind === "model-tradeoff" ? (
            <ModelTradeoffDemo />
          ) : (
            <TourStepVisual stepId={currentStep.id} />
          )}

          <div className="space-y-1.5 text-center">
            <h2 className="text-[15px] font-semibold tracking-[-0.2px] text-text leading-snug">
              {currentStep.title}
            </h2>
            <p className="text-[12px] text-ink-2 leading-snug">{copy.line}</p>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold border"
              style={{
                backgroundColor: "var(--guide-post-bg)",
                color: "var(--guide-post)",
                borderColor: "rgba(0, 184, 122, 0.28)",
              }}
            >
              <Check className="h-3 w-3" />
              {copy.tip}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-line/80 px-4 py-2.5">
          <button
            type="button"
            onClick={skipTour}
            className="text-[11px] font-medium text-ink-3 hover:text-text transition-colors cursor-pointer"
          >
            {t("tour.actions.skipTour", { defaultValue: "Skip" })}
          </button>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isFirst}
              onClick={prevStep}
              aria-label="Previous"
              className="rounded-full"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Button>
            {isLast ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={finishTour}
                className="help-sheen-btn rounded-full"
              >
                <Check className="h-3.5 w-3.5" />
                {t("tour.actions.finishDemo", { defaultValue: "Done" })}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={nextStep}
                className="help-sheen-btn rounded-full"
              >
                <span>{t("tour.actions.next", { defaultValue: "Next" })}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
