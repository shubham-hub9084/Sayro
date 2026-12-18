import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { SidebarSection } from "@/components/Sidebar";
import { useSettings } from "@/hooks/useSettings";
import {
  TOUR_SECTIONS,
  getStepsForSectionFilter,
} from "./tourCatalog";
import { useTourStore } from "./tourStore";
import { ModelTradeoffDemo } from "./ModelTradeoffDemo";
import { PostProcessSandbox } from "./PostProcessSandbox";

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
    skipSection,
    skipTour,
    restartTour,
    finishTour,
  } = useTourStore();

  const steps = getStepsForSectionFilter(sectionFilter);
  const currentStep = steps[stepIndex] ?? steps[0];
  const [targetBox, setTargetBox] = useState<TargetBox | null>(null);

  const experimentalEnabled = getSetting("experimental_enabled") ?? false;

  // Ensure the matching settings tab is active and experimental section is visible if required.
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

  // Locate, scroll into view, and track the spotlight target box.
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

  return (
    <>
      {/* Non-blocking spotlight highlight ring around active setting group */}
      {targetBox && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 rounded-xl ring-2 ring-logo-primary/80 transition-all duration-300 ease-out"
          style={{
            top: targetBox.top,
            left: targetBox.left,
            width: targetBox.width,
            height: targetBox.height,
            boxShadow:
              "0 0 0 4px color-mix(in srgb, var(--color-logo-primary) 16%, transparent)",
          }}
        />
      )}

      {/* Docked floating Guidance Panel (non-blocking so user can interact with real settings) */}
      <aside
        role="region"
        aria-label={t("tour.panel.ariaLabel", {
          defaultValue: "Interactive Product Tour Guide",
        })}
        className="sayro-update-toast fixed bottom-10 right-4 z-40 w-[390px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-5rem)] flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-background/95 backdrop-blur-xl shadow-2xl"
      >
        {/* Top bar: Section progress & controls */}
        <div className="flex items-center justify-between gap-2 border-b border-line bg-surface/70 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-logo-primary" />
            <span className="text-[11.5px] font-semibold text-text truncate">
              {t("tour.panel.stepCounter", {
                current: stepIndex + 1,
                total: steps.length,
                defaultValue: `Step ${stepIndex + 1} of ${steps.length}`,
              })}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={restartTour}
              title={t("tour.actions.restart", { defaultValue: "Restart Tour" })}
              aria-label={t("tour.actions.restart", {
                defaultValue: "Restart Tour",
              })}
              className="rounded-md p-1 text-ink-3 hover:bg-wash hover:text-text transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={skipTour}
              title={t("tour.actions.skipDemo", { defaultValue: "Skip Demo" })}
              aria-label={t("tour.actions.skipDemo", {
                defaultValue: "Skip Demo",
              })}
              className="rounded-md p-1 text-ink-3 hover:bg-wash hover:text-text transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Section pills */}
        <div className="flex items-center gap-1 px-4 pt-2.5">
          {visibleSections.map((sec, idx) => {
            const isActive = sec.id === currentStep.section;
            const isDone = idx < currentSectionIdx;
            return (
              <div
                key={sec.id}
                className={`flex-1 rounded-md px-1.5 py-1 text-center text-[10.5px] font-medium transition-colors ${
                  isActive
                    ? "bg-logo-primary/15 text-text border border-logo-primary/40"
                    : isDone
                      ? "bg-moss-wash text-moss border border-moss/30"
                      : "bg-surface text-ink-3 border border-line"
                }`}
              >
                {sec.label}
              </div>
            );
          })}
        </div>

        {/* Scrollable guidance content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-[12px]">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-wide text-logo-primary">
              {currentStep.featureName}
            </div>
            <h2 className="mt-0.5 text-[15px] font-semibold text-text leading-snug">
              {currentStep.title}
            </h2>
          </div>

          <div className="space-y-2 text-ink-2 leading-relaxed">
            <div>
              <span className="font-semibold text-text">
                {t("tour.labels.whatItDoes", { defaultValue: "What it does: " })}
              </span>
              {currentStep.whatItDoes}
            </div>
            <div>
              <span className="font-semibold text-text">
                {t("tour.labels.whyItMatters", { defaultValue: "Why it matters: " })}
              </span>
              {currentStep.whyItMatters}
            </div>
            <div>
              <span className="font-semibold text-text">
                {t("tour.labels.whenToUse", { defaultValue: "When to use it: " })}
              </span>
              {currentStep.whenToUse}
            </div>
            <div className="rounded-lg border border-line bg-surface/80 p-2">
              <span className="font-semibold text-text">
                {t("tour.labels.recommended", {
                  defaultValue: "Recommended: ",
                })}
              </span>
              {currentStep.recommended}
            </div>
            <div className="text-[11.5px] text-ink-3">
              <span className="font-medium text-ink-2">
                {t("tour.labels.impact", { defaultValue: "Effect & impact: " })}
              </span>
              {currentStep.impact} {currentStep.toggleEffect}
            </div>
          </div>

          {currentStep.demoKind === "model-tradeoff" && <ModelTradeoffDemo />}
          {currentStep.demoKind === "post-process-sandbox" && (
            <PostProcessSandbox />
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between gap-2 border-t border-line bg-surface/70 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isFirst}
              onClick={prevStep}
            >
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              {t("tour.actions.previous", { defaultValue: "Previous" })}
            </Button>
            {sectionFilter === "all" && !isLast && (
              <button
                type="button"
                onClick={skipSection}
                className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-ink-3 hover:text-text transition-colors cursor-pointer"
              >
                <span>
                  {t("tour.actions.skipSection", {
                    defaultValue: "Skip section",
                  })}
                </span>
                <ChevronRight className="h-3 w-3 ml-0.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {isLast ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={finishTour}
              >
                <Check className="h-3.5 w-3.5 mr-1" />
                {t("tour.actions.finishDemo", { defaultValue: "Finish Demo" })}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={nextStep}
              >
                <span>
                  {t("tour.actions.next", { defaultValue: "Next" })}
                </span>
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
