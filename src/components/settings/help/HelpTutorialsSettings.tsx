import React from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Play,
  SlidersHorizontal,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SettingsGroup } from "@/components/ui/SettingsGroup";
import { SettingContainer } from "@/components/ui/SettingContainer";
import { useSettings } from "@/hooks/useSettings";
import { TOUR_SECTIONS, type TourSectionId } from "@/components/onboarding/tour/tourCatalog";
import {
  extractTourSnapshot,
  useTourStore,
} from "@/components/onboarding/tour/tourStore";

const SECTION_ICONS: Record<TourSectionId, React.ComponentType<{ className?: string }>> = {
  models: Cpu,
  advanced: SlidersHorizontal,
  postprocessing: Wand2,
  general: Compass,
};

export const HelpTutorialsSettings: React.FC = () => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { status, visitedStepIds, completedSections, startTour, openWelcome } =
    useTourStore();

  const launchTour = (filter: "all" | TourSectionId) => {
    const snap = settings ? extractTourSnapshot(settings) : null;
    startTour(filter, snap);
  };

  const statusLabel =
    status === "completed"
      ? t("tour.help.statusCompleted", { defaultValue: "Completed" })
      : status === "skipped"
        ? t("tour.help.statusSkipped", { defaultValue: "Skipped" })
        : status === "active"
          ? t("tour.help.statusActive", { defaultValue: "In Progress" })
          : t("tour.help.statusNew", { defaultValue: "Not Started" });

  return (
    <div className="max-w-3xl w-full mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-semibold leading-[32px] tracking-[-0.4px] text-text">
          {t("sidebar.tutorials", { defaultValue: "Help & Tutorials" })}
        </h1>
        <p className="text-[12px] leading-[17px] text-ink-2">
          {t("tour.help.subtitle", {
            defaultValue:
              "Interactive walkthroughs covering every feature and setting in Sayro.",
          })}
        </p>
      </div>

      {/* Main Product Tour Card */}
      <div className="rounded-2xl border border-line-strong bg-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-logo-primary/15 text-logo-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold text-text">
                {t("tour.help.mainCardTitle", {
                  defaultValue: "Interactive Product Tour",
                })}
              </h2>
              <span className="rounded-full border border-line bg-background px-2 py-0.5 text-[10.5px] font-medium text-ink-2">
                {statusLabel}
              </span>
            </div>
            <p className="text-[12.5px] text-ink-2 leading-relaxed">
              {t("tour.help.mainCardDesc", {
                visited: visitedStepIds.length,
                defaultValue:
                  "Take a step-by-step interactive tour across Model, Advanced, Post Process, and General settings with live examples and safe rollback.",
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={openWelcome}
          >
            {t("tour.help.showWelcome", { defaultValue: "Welcome Screen" })}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => launchTour("all")}
          >
            <Play className="h-3.5 w-3.5 mr-1.5" />
            {t("tour.help.startFullTour", {
              defaultValue: "Start Product Tour",
            })}
          </Button>
        </div>
      </div>

      {/* Individual Section Guides */}
      <SettingsGroup
        title={t("tour.help.sectionGuidesTitle", {
          defaultValue: "Section Guides",
        })}
        description={t("tour.help.sectionGuidesDesc", {
          defaultValue:
            "Jump directly into a guided walkthrough for any individual section.",
        })}
      >
        {TOUR_SECTIONS.map((sec) => {
          const Icon = SECTION_ICONS[sec.id];
          const isDone = completedSections.includes(sec.id);
          return (
            <SettingContainer
              key={sec.id}
              title={sec.guideTitle}
              description={sec.summary}
              descriptionMode="inline"
              grouped={true}
              layout="horizontal"
            >
              <div className="flex items-center gap-2">
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-moss">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t("tour.help.doneBadge", { defaultValue: "Done" })}
                  </span>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => launchTour(sec.id)}
                >
                  <Icon className="h-3.5 w-3.5 mr-1.5" />
                  <span>
                    {t("tour.help.openGuide", { defaultValue: "Start Guide" })}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </div>
            </SettingContainer>
          );
        })}
      </SettingsGroup>
    </div>
  );
};
