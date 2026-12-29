import React from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Compass,
  Cpu,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Wand2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SayroVoiceOrb } from "@/components/shared/SayroVoiceOrb";

interface WelcomeScreenProps {
  onStartTour: () => void;
  onExploreOnMyOwn: () => void;
  onOpenTutorials: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartTour,
  onExploreOnMyOwn,
  onOpenTutorials,
}) => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: Cpu,
      label: "Models",
      count: "3",
      accent: "var(--guide-models)",
      bg: "var(--guide-models-bg)",
    },
    {
      icon: SlidersHorizontal,
      label: "Advanced",
      count: "5",
      accent: "var(--guide-advanced)",
      bg: "var(--guide-advanced-bg)",
    },
    {
      icon: Wand2,
      label: "Polish",
      count: "3",
      accent: "var(--guide-post)",
      bg: "var(--guide-post-bg)",
    },
    {
      icon: Compass,
      label: "General",
      count: "5",
      accent: "var(--guide-general)",
      bg: "var(--guide-general-bg)",
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sayro-tour-welcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-lg p-3 animate-fade"
    >
      <div
        className="help-modal-spring relative w-full max-w-[468px] overflow-hidden rounded-3xl border border-line-strong bg-surface p-6 space-y-5 text-center"
        style={{ backgroundImage: "var(--help-hero-mesh)" }}
      >
        {/* Studio Orb Centerpiece */}
        <div className="flex flex-col items-center gap-3 pt-1">
          <SayroVoiceOrb size={62} mode="ambient" />
          <div className="space-y-1">
            <h1
              id="sayro-tour-welcome-title"
              className="text-[23px] font-semibold tracking-[-0.4px] text-text leading-none"
            >
              {t("tour.welcome.title", { defaultValue: "Welcome to Sayro" })}
            </h1>
            <p className="text-[12.5px] font-semibold text-logo-primary tracking-[0.01em]">
              {t("tour.welcome.tagline", {
                defaultValue: "Speak. Clean. Type.",
              })}
            </p>
          </div>
        </div>

        {/* Connected 4-node visual journey */}
        <div className="relative grid grid-cols-4 gap-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[26px] left-[12%] right-[12%] h-px bg-line-strong"
          />
          {steps.map(({ icon: Icon, label, count, accent, bg }, idx) => (
            <div
              key={label}
              className="help-enter relative flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-background/85 backdrop-blur-sm py-3 px-1.5"
              style={{ "--stagger": idx + 1 } as React.CSSProperties}
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: bg,
                  color: accent,
                  borderColor: "rgba(255,255,255,0.08)",
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-semibold text-text">
                {label}
              </span>
              <span className="text-[10px] font-medium text-ink-3 tabular-nums">
                {count}
              </span>
            </div>
          ))}
        </div>

        {/* Subtle trust icon chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-ink-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-background/70 px-2.5 py-1">
            <Zap className="h-3 w-3 text-[var(--guide-models)]" />{" "}
            {t("tour.welcome.badgeLive", { defaultValue: "Live" })}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-background/70 px-2.5 py-1">
            <RotateCcw className="h-3 w-3 text-[var(--guide-advanced)]" />{" "}
            {t("tour.welcome.badgeUndo", { defaultValue: "Safe undo" })}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-background/70 px-2.5 py-1">
            <ShieldCheck className="h-3 w-3 text-[var(--guide-post)]" />{" "}
            {t("tour.welcome.badgeOffline", { defaultValue: "Offline" })}
          </span>
        </div>

        {/* Clean Action Footer */}
        <div className="flex items-center justify-between gap-2 pt-3.5 border-t border-line/80">
          <button
            type="button"
            onClick={onOpenTutorials}
            className="text-[12px] font-medium text-ink-3 hover:text-text transition-colors cursor-pointer"
          >
            {t("tour.welcome.exploreLater", { defaultValue: "Guides" })}
          </button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onExploreOnMyOwn}
              className="rounded-full"
            >
              {t("tour.welcome.skipForNow", { defaultValue: "Skip" })}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onStartTour}
              className="help-sheen-btn rounded-full"
            >
              <span>
                {t("tour.welcome.startTour", { defaultValue: "Start Tour" })}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
