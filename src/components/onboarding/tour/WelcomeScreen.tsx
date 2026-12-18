import React from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, Clock, Compass, Cpu, SlidersHorizontal, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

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

  const sections = [
    {
      icon: Cpu,
      title: t("tour.welcome.sections.models.title", {
        defaultValue: "1. Models",
      }),
      detail: t("tour.welcome.sections.models.detail", {
        defaultValue: "Pick and manage offline speech engines.",
      }),
    },
    {
      icon: SlidersHorizontal,
      title: t("tour.welcome.sections.advanced.title", {
        defaultValue: "2. Advanced",
      }),
      detail: t("tour.welcome.sections.advanced.detail", {
        defaultValue: "Tray behavior, overlays, VAD & GPU settings.",
      }),
    },
    {
      icon: Wand2,
      title: t("tour.welcome.sections.post.title", {
        defaultValue: "3. Post Process",
      }),
      detail: t("tour.welcome.sections.post.detail", {
        defaultValue: "Filler cleanup, custom words & AI polishing.",
      }),
    },
    {
      icon: Compass,
      title: t("tour.welcome.sections.general.title", {
        defaultValue: "4. General",
      }),
      detail: t("tour.welcome.sections.general.detail", {
        defaultValue: "Shortcuts, mic, theme, language & updates.",
      }),
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sayro-tour-welcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 animate-fade"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-background shadow-2xl">
        {/* Subtle ambient header glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-logo-primary/15 blur-3xl"
        />

        <div className="relative p-7 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface shadow-sm">
                <img
                  src="/icons/sayro/sayro-44.png"
                  alt="Sayro"
                  className="h-9 w-9 rounded-xl object-cover"
                />
              </div>
              <div>
                <h1
                  id="sayro-tour-welcome-title"
                  className="text-xl font-semibold tracking-tight text-text"
                >
                  {t("tour.welcome.title", {
                    defaultValue: "Welcome to Sayro",
                  })}
                </h1>
                <p className="text-sm font-medium text-logo-primary">
                  {t("tour.welcome.tagline", {
                    defaultValue: "Your voice, your workflow, your control.",
                  })}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-2">
              <Clock className="h-3 w-3 text-logo-primary" />
              {t("tour.welcome.duration", { defaultValue: "~3 min tour" })}
            </span>
          </div>

          <p className="text-[13px] leading-relaxed text-ink-2">
            {t("tour.welcome.intro", {
              defaultValue:
                "Let's take a quick interactive tour to help you understand Sayro's features and configure your experience. You can try real controls safely and choose whether to keep or restore your settings at the end.",
            })}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {sections.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-line bg-surface/80 p-3 flex items-start gap-2.5"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-logo-primary/12 text-logo-primary">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-text">
                      {item.title}
                    </div>
                    <div className="text-[11.5px] leading-snug text-ink-2">
                      {item.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-line">
            <button
              type="button"
              onClick={onOpenTutorials}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-3 hover:text-text transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t("tour.welcome.exploreLater", {
                defaultValue: "Explore feature guides later",
              })}
            </button>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onExploreOnMyOwn}
              >
                {t("tour.welcome.skipForNow", {
                  defaultValue: "Explore on My Own",
                })}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onStartTour}
              >
                <span>
                  {t("tour.welcome.startTour", {
                    defaultValue: "Start Product Tour",
                  })}
                </span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
