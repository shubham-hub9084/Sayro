import React from "react";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hooks/useSettings";

const RAW_SAMPLE =
  "umm so basically i wanted to tell you that the meeting is tomorrow at 10 am and we need to prepare everything";

export const PostProcessSandbox: React.FC = () => {
  const { t } = useTranslation();
  const { getSetting, updateSetting } = useSettings();

  const removeFillers = getSetting("filler_word_removal_enabled") ?? true;
  const voicePunctuation = getSetting("voice_punctuation_enabled") ?? true;
  const aiPostProcess = getSetting("post_process_enabled") ?? false;

  const computedOutput = React.useMemo(() => {
    let text = RAW_SAMPLE;
    if (removeFillers) {
      text = text
        .replace(/^(umm|uh|hmm)\s+/i, "")
        .replace(/\bso basically\s+/gi, "");
    }
    if (aiPostProcess) {
      text = removeFillers
        ? "I wanted to tell you that the meeting is tomorrow at 10 AM, and we need to prepare everything."
        : "Umm, so basically I wanted to tell you that the meeting is tomorrow at 10 AM, and we need to prepare everything.";
    } else if (voicePunctuation) {
      text = text.charAt(0).toUpperCase() + text.slice(1) + ".";
      text = text.replace(/\bi\b/g, "I").replace(/\b10 am\b/g, "10 AM");
    }
    return text;
  }, [removeFillers, voicePunctuation, aiPostProcess]);

  const appliedRules: string[] = [];
  if (removeFillers) {
    appliedRules.push(
      t("tour.postDemo.ruleFillers", {
        defaultValue: "Remove Filler Words stripped 'umm so basically'",
      }),
    );
  }
  if (voicePunctuation || aiPostProcess) {
    appliedRules.push(
      t("tour.postDemo.ruleCaps", {
        defaultValue: "Capitalized sentence, 'I', '10 AM', and added period",
      }),
    );
  }
  if (aiPostProcess) {
    appliedRules.push(
      t("tour.postDemo.ruleAi", {
        defaultValue: "AI Post Processing inserted natural clause comma",
      }),
    );
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
          {t("tour.postDemo.title", {
            defaultValue: "Live Pipeline Preview (Real Settings)",
          })}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() =>
            void updateSetting("filler_word_removal_enabled", !removeFillers)
          }
          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            removeFillers
              ? "border-logo-primary/60 bg-logo-primary/15 text-text"
              : "border-line bg-background text-ink-3"
          }`}
        >
          {t("tour.postDemo.toggleFillers", { defaultValue: "Remove Fillers" })}
        </button>
        <button
          type="button"
          onClick={() =>
            void updateSetting("voice_punctuation_enabled", !voicePunctuation)
          }
          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            voicePunctuation
              ? "border-logo-primary/60 bg-logo-primary/15 text-text"
              : "border-line bg-background text-ink-3"
          }`}
        >
          {t("tour.postDemo.togglePunct", { defaultValue: "Punctuation & Caps" })}
        </button>
        <button
          type="button"
          onClick={() => void updateSetting("post_process_enabled", !aiPostProcess)}
          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            aiPostProcess
              ? "border-logo-primary/60 bg-logo-primary/15 text-text"
              : "border-line bg-background text-ink-3"
          }`}
        >
          {t("tour.postDemo.toggleAi", { defaultValue: "AI Rewrite" })}
        </button>
      </div>

      <div className="space-y-1.5 text-[11.5px]">
        <div className="rounded-lg border border-line bg-background/70 p-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-3 mb-0.5">
            {t("tour.postDemo.rawLabel", { defaultValue: "Raw Spoken Input" })}
          </div>
          <p className="text-ink-2 italic">“{RAW_SAMPLE}”</p>
        </div>

        <div className="rounded-lg border border-logo-primary/35 bg-logo-primary/8 p-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-logo-primary mb-0.5">
            {t("tour.postDemo.cleanLabel", { defaultValue: "Result Typed Into App" })}
          </div>
          <p className="text-text font-medium">“{computedOutput}”</p>
        </div>
      </div>

      {appliedRules.length > 0 && (
        <ul className="space-y-0.5 text-[11px] text-ink-2 list-disc ps-4">
          {appliedRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}
    </div>
  );
};
