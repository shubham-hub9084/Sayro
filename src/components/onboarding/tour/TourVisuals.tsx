import React from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Check,
  Cloud,
  Cpu,
  FolderOpen,
  Globe,
  Mic,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";

/** Compact, animated mini-UI visuals for every tour step — studio polish, zero prose. */
export const TourStepVisual: React.FC<{ stepId: string }> = ({ stepId }) => {
  const { t } = useTranslation();
  switch (stepId) {
    case "models-overview":
      return (
        <VisualFrame accent="var(--guide-models-bg)">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="rounded-full bg-[var(--guide-models-bg)] border border-[var(--guide-models)]/40 px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--guide-models)]">
              {t("tour.visuals.live", { defaultValue: "Live" })}
            </span>
            <span className="rounded-full bg-surface border border-line px-2.5 py-0.5 text-[10.5px] text-ink-3">
              {t("tour.visuals.translates", { defaultValue: "Translates" })}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface border border-line px-2 py-0.5 text-[10.5px] font-semibold text-text">
              <Zap className="h-3 w-3 text-[var(--guide-models)]" />{" "}
              {t("tour.visuals.grade", { defaultValue: "A+" })}
            </span>
          </div>
          <div className="flex items-end gap-1 h-4 ml-2">
            {[42, 68, 86, 100].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-[var(--guide-models)] help-pill-bar"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </VisualFrame>
      );

    case "models-local":
      return (
        <VisualFrame accent="var(--guide-models-bg)">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface border border-line text-ink-2 shadow-sm">
              <FolderOpen className="h-4 w-4" />
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--guide-models)] help-flow-arrow" />
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--guide-post)]/35 bg-[var(--guide-post-bg)] px-3 py-2 text-[11px] font-semibold text-[var(--guide-post)]">
              <Check className="h-3.5 w-3.5" />
              {t("tour.visuals.parakeetV3", { defaultValue: "Parakeet V3" })}
            </div>
          </div>
        </VisualFrame>
      );

    case "models-catalog":
      return (
        <VisualFrame accent="var(--guide-models-bg)">
          <div className="w-full max-w-[230px] space-y-2 text-[10.5px]">
            <div className="flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-[var(--guide-models)] shrink-0" />
              <span className="w-12 text-ink-2 font-medium">
                {t("tour.visuals.speed", { defaultValue: "Speed" })}
              </span>
              <div className="h-1.5 flex-1 rounded-full bg-surface-highest overflow-hidden">
                <div className="h-full w-[90%] rounded-full bg-[var(--guide-models)] help-progress-fill" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--guide-post)] shrink-0" />
              <span className="w-12 text-ink-2 font-medium">
                {t("tour.visuals.quality", { defaultValue: "Quality" })}
              </span>
              <div className="h-1.5 flex-1 rounded-full bg-surface-highest overflow-hidden">
                <div className="h-full w-[96%] rounded-full bg-[var(--guide-post)] help-progress-fill" />
              </div>
            </div>
          </div>
        </VisualFrame>
      );

    case "advanced-app-lifecycle":
      return (
        <VisualFrame accent="var(--guide-advanced-bg)">
          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[10.5px] font-medium text-text shadow-sm">
              {t("tour.visuals.hidden", { defaultValue: "Hidden" })}
            </div>
            <ArrowRight className="h-3 w-3 text-ink-3 help-flow-arrow" />
            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--guide-advanced)]/40 bg-[var(--guide-advanced-bg)] px-2.5 py-1.5 text-[10.5px] font-semibold text-[var(--guide-advanced)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--guide-post)] animate-pulse" />
              {t("tour.visuals.tray", { defaultValue: "Tray" })}
            </div>
            <ArrowRight className="h-3 w-3 text-ink-3 help-flow-arrow" />
            <div className="rounded-lg border border-line bg-surface px-2 py-1.5 text-[10.5px] text-ink-3">
              {t("tour.visuals.sleep5m", { defaultValue: "5m Sleep" })}
            </div>
          </div>
        </VisualFrame>
      );

    case "advanced-overlay":
      return (
        <VisualFrame accent="var(--guide-advanced-bg)">
          <div className="inline-flex items-center gap-3 rounded-full bg-black border border-[#38444d] px-4 py-2 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.65),0_0_0_1px_rgba(28,156,240,0.18)]">
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f4212e] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f4212e]" />
            </span>
            <div className="flex items-center gap-1 h-4">
              {[38, 72, 100, 62, 88, 52, 70].map((h, i) => (
                <span
                  key={i}
                  className="w-[2.5px] rounded-full bg-[#1c9cf0] help-pill-bar"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-[#72767a] tabular-nums">
              0:04
            </span>
          </div>
        </VisualFrame>
      );

    case "advanced-output":
      return (
        <VisualFrame accent="var(--guide-advanced-bg)">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--guide-advanced-bg)] text-[var(--guide-advanced)] border border-[var(--guide-advanced)]/30">
              <Mic className="h-4 w-4" />
            </div>
            <ArrowRight className="h-3 w-3 text-ink-3 help-flow-arrow" />
            <div className="flex items-center gap-1">
              <MiniKey>{t("tour.visuals.keyCtrl", { defaultValue: "Ctrl" })}</MiniKey>
              <span className="text-[10px] text-ink-3">+</span>
              <MiniKey>V</MiniKey>
            </div>
            <ArrowRight className="h-3 w-3 text-ink-3 help-flow-arrow" />
            <div className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-text shadow-sm">
              {t("tour.visuals.sampleHi", { defaultValue: "Hi" })}
              <span className="text-[var(--guide-models)] animate-pulse">|</span>
            </div>
          </div>
        </VisualFrame>
      );

    case "advanced-transcription":
      return (
        <VisualFrame accent="var(--guide-advanced-bg)">
          <div className="flex items-center gap-1 h-7">
            {[28, 58, 95, 72, 34].map((h, i) => (
              <span
                key={`a-${i}`}
                className="w-1.5 rounded-full bg-[var(--guide-advanced)] help-pill-bar"
                style={{ height: `${h}%` }}
              />
            ))}
            <span className="mx-1.5 rounded-md border border-dashed border-line-strong bg-surface/60 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-ink-3">
              {t("tour.visuals.cut", { defaultValue: "Cut" })}
            </span>
            {[38, 82, 100, 62, 30].map((h, i) => (
              <span
                key={`b-${i}`}
                className="w-1.5 rounded-full bg-[var(--guide-advanced)] help-pill-bar"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </VisualFrame>
      );

    case "advanced-experimental":
      return (
        <VisualFrame accent="var(--guide-advanced-bg)">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--guide-advanced)]/40 bg-[var(--guide-advanced-bg)] px-3 py-1.5 text-[11px] font-semibold text-[var(--guide-advanced)]">
              <Zap className="h-3.5 w-3.5" />{" "}
              {t("tour.visuals.vulkan", { defaultValue: "Vulkan" })}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-ink-3 help-flow-arrow" />
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-[11px] font-medium text-ink-2">
              <Cpu className="h-3.5 w-3.5" /> CPU
            </span>
          </div>
        </VisualFrame>
      );

    case "post-custom-words":
      return (
        <VisualFrame accent="var(--guide-post-bg)">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11.5px] text-ink-3 line-through">
              {t("tour.visuals.sampleBeforeWord", { defaultValue: "say row" })}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--guide-post)] help-flow-arrow" />
            <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--guide-post)]/40 bg-[var(--guide-post-bg)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--guide-post)]">
              <Check className="h-3 w-3" />{" "}
              {t("tour.visuals.sampleAfterWord", { defaultValue: "Sayro" })}
            </span>
          </div>
        </VisualFrame>
      );

    case "post-ai":
      return (
        <VisualFrame accent="var(--guide-post-bg)">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[10.5px] text-ink-2">
              <Mic className="h-3 w-3 text-[var(--guide-models)]" />{" "}
              {t("tour.visuals.local", { defaultValue: "Local" })}
            </span>
            <ArrowRight className="h-3 w-3 text-ink-3 help-flow-arrow" />
            <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--guide-models)]/35 bg-[var(--guide-models-bg)] px-2.5 py-1.5 text-[10.5px] font-semibold text-[var(--guide-models)]">
              <Cloud className="h-3 w-3" /> AI
            </span>
            <ArrowRight className="h-3 w-3 text-ink-3 help-flow-arrow" />
            <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--guide-post)]/35 bg-[var(--guide-post-bg)] px-2.5 py-1.5 text-[10.5px] font-semibold text-[var(--guide-post)]">
              <ShieldCheck className="h-3 w-3" />{" "}
              {t("tour.visuals.safe", { defaultValue: "Safe" })}
            </span>
          </div>
        </VisualFrame>
      );

    case "general-shortcuts":
      return (
        <VisualFrame accent="var(--guide-general-bg)">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <MiniKey active>
                {t("tour.visuals.keyCtrl", { defaultValue: "Ctrl" })}
              </MiniKey>
              <span className="text-[11px] text-ink-3">+</span>
              <MiniKey active>
                {t("tour.visuals.keySpace", { defaultValue: "Space" })}
              </MiniKey>
            </div>
            <span className="h-4 w-px bg-line" />
            <div className="flex items-center gap-1.5">
              <MiniKey>{t("tour.visuals.keyEsc", { defaultValue: "Esc" })}</MiniKey>
              <span className="text-[10.5px] text-ink-3">
                {t("tour.visuals.cancel", { defaultValue: "Cancel" })}
              </span>
            </div>
          </div>
        </VisualFrame>
      );

    case "general-activation":
      return (
        <VisualFrame accent="var(--guide-general-bg)">
          <div className="grid grid-cols-2 gap-2.5 w-full max-w-[240px]">
            <div className="rounded-xl border border-line bg-surface p-2 text-center space-y-1.5">
              <div className="mx-auto h-2 w-14 rounded-full bg-[var(--guide-general)]" />
              <div className="text-[10px] font-semibold text-text">
                {t("tour.visuals.hold", { defaultValue: "Hold" })}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--guide-general)]/40 bg-[var(--guide-general-bg)] p-2 text-center space-y-1.5">
              <div className="flex items-center justify-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--guide-general)]" />
                <span className="h-0.5 w-7 bg-[var(--guide-general)]/40" />
                <span className="h-2 w-2 rounded-full bg-[var(--guide-general)]" />
              </div>
              <div className="text-[10px] font-semibold text-[var(--guide-general)]">
                {t("tour.visuals.tap", { defaultValue: "Tap" })}
              </div>
            </div>
          </div>
        </VisualFrame>
      );

    case "general-languages":
      return (
        <VisualFrame accent="var(--guide-general-bg)">
          <div className="flex items-center gap-1.5">
            <Globe className="h-4 w-4 text-[var(--guide-general)] mr-0.5" />
            {["EN", "ES", "HI", "ZH"].map((code) => (
              <span
                key={code}
                className="rounded-md border border-line bg-surface px-2 py-0.5 text-[10.5px] font-semibold text-text shadow-sm"
              >
                {code}
              </span>
            ))}
            <span className="rounded-md bg-[var(--guide-general-bg)] border border-[var(--guide-general)]/35 px-2 py-0.5 text-[10.5px] font-semibold text-[var(--guide-general)]">
              {t("tour.visuals.auto", { defaultValue: "Auto" })}
            </span>
          </div>
        </VisualFrame>
      );

    case "general-sound":
      return (
        <VisualFrame accent="var(--guide-general-bg)">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--guide-models-bg)] text-[var(--guide-models)] border border-[var(--guide-models)]/25">
              <Mic className="h-4 w-4" />
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-ink-3 help-flow-arrow" />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface border border-line text-ink-3">
              <VolumeX className="h-4 w-4" />
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-ink-3 help-flow-arrow" />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--guide-post-bg)] text-[var(--guide-post)] border border-[var(--guide-post)]/25">
              <Volume2 className="h-4 w-4" />
            </div>
          </div>
        </VisualFrame>
      );

    case "about-preferences":
      return (
        <VisualFrame accent="var(--guide-general-bg)">
          <div className="flex items-center gap-3">
            <div className="inline-flex overflow-hidden rounded-xl border border-line shadow-sm">
              <span className="flex h-8 w-9 items-center justify-center bg-white text-[#0f1419]">
                <Sun className="h-3.5 w-3.5" />
              </span>
              <span className="flex h-8 w-9 items-center justify-center bg-black text-[#e7e9ea]">
                <Moon className="h-3.5 w-3.5" />
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--guide-models-bg)] border border-[var(--guide-models)]/30 px-2.5 py-1 text-[10.5px] font-semibold text-[var(--guide-models)]">
              <RefreshCw className="h-3 w-3" />{" "}
              {t("tour.visuals.autoUpdate", { defaultValue: "Auto Update" })}
            </span>
          </div>
        </VisualFrame>
      );

    default:
      return null;
  }
};

/** Studio showcase thumbnail stage for each Section Guide card on Help & Tutorials. */
export const SectionPreviewStrip: React.FC<{
  section: "models" | "advanced" | "postprocessing" | "general";
}> = ({ section }) => {
  const { t } = useTranslation();
  switch (section) {
    case "models":
      return (
        <Stage tint="var(--guide-models-bg)">
          <div className="flex items-center justify-between w-full gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-line px-2.5 py-1 text-[10.5px] font-semibold text-text shadow-sm">
              <Zap className="h-3 w-3 text-[var(--guide-models)]" />{" "}
              {t("tour.visuals.parakeet", { defaultValue: "Parakeet" })}
            </span>
            <div className="flex items-end gap-1 h-5">
              {[42, 68, 86, 100].map((h, i) => (
                <span
                  key={i}
                  className="help-eq-bar w-2 rounded-full bg-[var(--guide-models)]"
                  style={{ height: `${h}%`, opacity: 0.48 + i * 0.17 }}
                />
              ))}
            </div>
          </div>
        </Stage>
      );
    case "advanced":
      return (
        <Stage tint="var(--guide-advanced-bg)">
          <div className="flex items-center justify-between w-full gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-black border border-[#38444d] px-2.5 py-1 shadow-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f4212e] animate-pulse" />
              <span className="flex items-center gap-[2.5px] h-3.5">
                {[45, 95, 70, 100, 50].map((h, i) => (
                  <span
                    key={i}
                    className="help-pill-bar w-[2px] rounded-full bg-[#1c9cf0]"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface border border-line px-2 py-0.5 text-[10px] font-semibold text-[var(--guide-advanced)] shadow-sm">
              <Zap className="h-3 w-3" /> GPU
            </span>
          </div>
        </Stage>
      );
    case "postprocessing":
      return (
        <Stage tint="var(--guide-post-bg)">
          <div className="flex items-center justify-center gap-2.5 text-[11px]">
            <span className="rounded-lg bg-surface border border-line px-2 py-1 text-ink-3 line-through">
              {t("tour.visuals.sampleBeforeClean", { defaultValue: "umm hi" })}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--guide-post)] help-flow-arrow shrink-0" />
            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--guide-post-bg)] border border-[var(--guide-post)]/35 px-2.5 py-1 font-semibold text-[var(--guide-post)]">
              <Check className="h-3 w-3" />{" "}
              {t("tour.visuals.sampleAfterClean", { defaultValue: "Hi." })}
            </span>
          </div>
        </Stage>
      );
    case "general":
      return (
        <Stage tint="var(--guide-general-bg)">
          <div className="flex items-center justify-center gap-1.5">
            <MiniKey className="help-keycap">
              {t("tour.visuals.keyCtrl", { defaultValue: "Ctrl" })}
            </MiniKey>
            <span className="text-[10px] font-semibold text-ink-3">+</span>
            <MiniKey className="help-keycap" active>
              {t("tour.visuals.keySpace", { defaultValue: "Space" })}
            </MiniKey>
          </div>
        </Stage>
      );
  }
};

const Stage: React.FC<{ children: React.ReactNode; tint: string }> = ({
  children,
  tint,
}) => (
  <div
    className="flex h-[56px] w-full items-center justify-center rounded-xl border border-line/90 px-3"
    style={{
      backgroundImage: `radial-gradient(120% 140% at 50% 0%, ${tint} 0%, transparent 72%)`,
      backgroundColor: "var(--color-background)",
    }}
  >
    {children}
  </div>
);

const VisualFrame: React.FC<{ children: React.ReactNode; accent: string }> = ({
  children,
  accent,
}) => (
  <div
    className="flex min-h-[68px] w-full items-center justify-center rounded-xl border border-line px-3 py-3"
    style={{
      backgroundImage: `radial-gradient(120% 130% at 50% 0%, ${accent} 0%, transparent 72%)`,
      backgroundColor: "var(--color-background)",
    }}
  >
    {children}
  </div>
);

const MiniKey: React.FC<{
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}> = ({ children, active, className = "" }) => (
  <kbd
    className={`inline-flex items-center justify-center rounded-[7px] border px-2 py-1 font-mono text-[10.5px] font-semibold leading-none shadow-[0_2px_0_0_var(--color-line)] ${
      active
        ? "border-[var(--guide-general)]/45 bg-[var(--guide-general-bg)] text-[var(--guide-general)]"
        : "border-line-strong bg-surface text-text"
    } ${className}`}
  >
    {children}
  </kbd>
);
