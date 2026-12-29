import React from "react";
import { ArrowDown } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

const RAW_SAMPLE = "umm so basically meeting at 10 am tomorrow";

export const PostProcessSandbox: React.FC = () => {
  const { getSetting, updateSetting } = useSettings();

  const removeFillers = getSetting("filler_word_removal_enabled") ?? true;
  const voicePunctuation = getSetting("voice_punctuation_enabled") ?? true;
  const aiPostProcess = getSetting("post_process_enabled") ?? false;

  const output = React.useMemo(() => {
    let text = RAW_SAMPLE;
    if (removeFillers) {
      text = text
        .replace(/^(umm|uh|hmm)\s+/i, "")
        .replace(/\bso basically\s+/gi, "");
    }
    if (aiPostProcess) {
      return removeFillers
        ? "Meeting at 10 AM tomorrow."
        : "Umm, so basically meeting at 10 AM tomorrow.";
    }
    if (voicePunctuation) {
      text = text.charAt(0).toUpperCase() + text.slice(1) + ".";
      text = text.replace(/\b10 am\b/g, "10 AM");
    }
    return text;
  }, [removeFillers, voicePunctuation, aiPostProcess]);

  return (
    <div className="rounded-xl border border-line bg-background p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <TogglePill
          active={removeFillers}
          label="Fillers"
          onClick={() =>
            void updateSetting("filler_word_removal_enabled", !removeFillers)
          }
        />
        <TogglePill
          active={voicePunctuation}
          label="Punctuation"
          onClick={() =>
            void updateSetting("voice_punctuation_enabled", !voicePunctuation)
          }
        />
        <TogglePill
          active={aiPostProcess}
          label="AI"
          onClick={() =>
            void updateSetting("post_process_enabled", !aiPostProcess)
          }
        />
      </div>

      <div className="text-center space-y-1 text-[11.5px]">
        <p className="text-ink-3 line-through decoration-ink-3/60">
          {RAW_SAMPLE}
        </p>
        <ArrowDown
          className="h-3.5 w-3.5 mx-auto text-logo-primary"
          aria-hidden="true"
        />
        <p className="text-text font-semibold">{output}</p>
      </div>
    </div>
  );
};

const TogglePill: React.FC<{
  active: boolean;
  label: string;
  onClick: () => void;
}> = ({ active, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
      active
        ? "border-logo-primary/35 bg-secondary-container text-on-secondary-container"
        : "border-line bg-surface text-ink-3"
    }`}
  >
    {label}
  </button>
);
