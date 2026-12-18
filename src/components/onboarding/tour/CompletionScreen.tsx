import React from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useSettings } from "@/hooks/useSettings";
import { TOUR_SECTIONS } from "./tourCatalog";
import { extractTourSnapshot, useTourStore } from "./tourStore";

interface CompletionScreenProps {
  onApplyAndStart: () => void;
  onRestoreAndReview: () => void;
  onApplyAndReview: () => void;
}

const TRACKED_LABELS: Record<string, string> = {
  selected_model: "Active Speech Model",
  autostart_enabled: "Launch on Startup",
  start_hidden: "Start Hidden",
  show_tray_icon: "Show Tray Icon",
  overlay_style: "Overlay Style",
  overlay_position: "Overlay Position",
  model_unload_timeout: "Unload Model Timeout",
  paste_method: "Paste Method",
  clipboard_handling: "Clipboard Handling",
  auto_submit: "Auto Submit",
  vad_enabled: "Voice Activity Detection",
  long_form_chunking: "Long Audio Chunking",
  append_trailing_space: "Append Trailing Space",
  filler_word_removal_enabled: "Remove Filler Words",
  smart_list_formatting_enabled: "Smart List Formatting",
  developer_mode_enabled: "Developer Mode",
  voice_punctuation_enabled: "Voice Punctuation",
  post_process_enabled: "AI Post Processing",
  experimental_enabled: "Experimental Features",
  shortcut_activation: "Shortcut Behavior",
  mute_while_recording: "Mute While Recording",
  audio_feedback: "Audio Feedback",
  theme: "Application Theme",
  show_whats_new_on_update: "Show What's New",
};

export const CompletionScreen: React.FC<CompletionScreenProps> = ({
  onApplyAndStart,
  onRestoreAndReview,
  onApplyAndReview,
}) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { completedSections, visitedStepIds, snapshot } = useTourStore();

  const modifiedLabels = React.useMemo(() => {
    if (!snapshot || !settings) return [];
    const current = extractTourSnapshot(settings);
    return (Object.keys(snapshot) as Array<keyof typeof snapshot>)
      .filter((k) => snapshot[k] !== current[k])
      .map((k) => TRACKED_LABELS[k] ?? k);
  }, [snapshot, settings]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sayro-tour-complete-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 animate-fade"
    >
      <div className="w-full max-w-lg rounded-2xl border border-line-strong bg-background shadow-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-moss-wash text-moss">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1
              id="sayro-tour-complete-title"
              className="text-lg font-semibold text-text"
            >
              {t("tour.complete.title", {
                defaultValue: "You're Ready to Use Sayro!",
              })}
            </h1>
            <p className="text-[12.5px] text-ink-2">
              {t("tour.complete.subtitle", {
                explored: visitedStepIds.length,
                defaultValue: `Explored ${visitedStepIds.length} feature guides across Sayro.`,
              })}
            </p>
          </div>
        </div>

        {/* Completed Sections */}
        <div className="grid grid-cols-2 gap-2">
          {TOUR_SECTIONS.map((sec) => {
            const done = completedSections.includes(sec.id);
            return (
              <div
                key={sec.id}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-medium ${
                  done
                    ? "border-moss/30 bg-moss-wash text-text"
                    : "border-line bg-surface text-ink-3"
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    done ? "text-moss" : "text-ink-3"
                  }`}
                />
                <span>{sec.label}</span>
              </div>
            );
          })}
        </div>

        {/* Configuration changes summary */}
        <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2 text-[12px]">
          <div className="font-semibold text-text">
            {modifiedLabels.length > 0
              ? t("tour.complete.changesTitle", {
                  count: modifiedLabels.length,
                  defaultValue: `Settings updated during tour (${modifiedLabels.length}):`,
                })
              : t("tour.complete.noChangesTitle", {
                  defaultValue: "Beginner Recommendations:",
                })}
          </div>
          {modifiedLabels.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {modifiedLabels.map((label) => (
                <span
                  key={label}
                  className="rounded-md border border-line bg-background px-2 py-0.5 text-[11px] text-ink-2"
                >
                  {label}
                </span>
              ))}
            </div>
          ) : (
            <ul className="space-y-1 text-ink-2 list-disc ps-4">
              <li>
                {t("tour.complete.tipShortcut", {
                  defaultValue:
                    "Press Ctrl + Space anywhere to dictate (hold or tap).",
                })}
              </li>
              <li>
                {t("tour.complete.tipModel", {
                  defaultValue:
                    "Parakeet V3 gives fast, punctuation-ready offline accuracy.",
                })}
              </li>
              <li>
                {t("tour.complete.tipPost", {
                  defaultValue:
                    "Enable AI Post Processing for online grammar polishing with automatic offline fallback.",
                })}
              </li>
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line">
          <div className="flex items-center gap-2">
            {modifiedLabels.length > 0 && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onRestoreAndReview}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                {t("tour.complete.restorePrevious", {
                  defaultValue: "Restore Previous Settings",
                })}
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onApplyAndReview}
            >
              {t("tour.complete.reviewSettings", {
                defaultValue: "Review Settings",
              })}
            </Button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onApplyAndStart}
          >
            {t("tour.complete.startUsing", {
              defaultValue: "Start Using Sayro",
            })}
          </Button>
        </div>
      </div>
    </div>
  );
};
