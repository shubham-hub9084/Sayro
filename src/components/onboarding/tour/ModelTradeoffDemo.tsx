import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useModelStore } from "@/stores/modelStore";
import { formatModelSize } from "@/lib/utils/format";

export const ModelTradeoffDemo: React.FC = () => {
  const { t } = useTranslation();
  const { models, currentModel } = useModelStore();

  const candidates = useMemo(() => {
    const picked = models.filter((m) => !m.is_custom).slice(0, 4);
    return picked.length > 0 ? picked : models.slice(0, 4);
  }, [models]);

  const [selectedId, setSelectedId] = useState<string>(
    () => currentModel || candidates[0]?.id || "",
  );

  const selected =
    candidates.find((m) => m.id === selectedId) ?? candidates[0] ?? null;

  if (!selected) return null;

  const speedPct = Math.round((selected.speed_score ?? 0.5) * 100);
  const accuracyPct = Math.round((selected.accuracy_score ?? 0.5) * 100);
  const memoryLabel =
    selected.size_mb > 900
      ? t("tour.modelDemo.memHigh", { defaultValue: "Higher (~1.5–2.5 GB RAM)" })
      : selected.size_mb > 450
        ? t("tour.modelDemo.memMedium", { defaultValue: "Balanced (~0.8–1.4 GB RAM)" })
        : t("tour.modelDemo.memLight", { defaultValue: "Light (~300–600 MB RAM)" });

  return (
    <div className="rounded-xl border border-line bg-surface p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
          {t("tour.modelDemo.title", {
            defaultValue: "Interactive Model Comparison",
          })}
        </span>
        <span className="text-[11px] text-ink-3">
          {t("tour.modelDemo.noDownloadNote", {
            defaultValue: "Preview only — does not auto-download",
          })}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {candidates.map((m) => {
          const active = m.id === selected.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? "border-logo-primary bg-logo-primary/15 text-text"
                  : "border-line bg-background text-ink-2 hover:text-text"
              }`}
            >
              {m.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-0.5 text-[11.5px]">
        <div className="space-y-1">
          <div className="flex justify-between text-ink-2">
            <span>{t("tour.modelDemo.speed", { defaultValue: "Processing speed" })}</span>
            <span className="font-medium text-text tabular-nums">{speedPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-wash overflow-hidden">
            <div
              className="h-full rounded-full bg-logo-primary transition-all duration-300"
              style={{ width: `${Math.max(speedPct, 10)}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-ink-2">
            <span>{t("tour.modelDemo.accuracy", { defaultValue: "Recognition accuracy" })}</span>
            <span className="font-medium text-text tabular-nums">{accuracyPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-wash overflow-hidden">
            <div
              className="h-full rounded-full bg-moss transition-all duration-300"
              style={{ width: `${Math.max(accuracyPct, 10)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-2 border-t border-line pt-2">
        <span>
          {t("tour.modelDemo.size", { defaultValue: "Disk:" })}{" "}
          <strong className="text-text">{formatModelSize(selected.size_mb)}</strong>
        </span>
        <span>
          {t("tour.modelDemo.memory", { defaultValue: "Memory:" })}{" "}
          <strong className="text-text">{memoryLabel}</strong>
        </span>
        <span>
          <strong className="text-text">
            {selected.is_downloaded
              ? t("tour.modelDemo.installed", { defaultValue: "Installed on PC" })
              : t("tour.modelDemo.notInstalled", { defaultValue: "Ready to download" })}
          </strong>
        </span>
      </div>
    </div>
  );
};
