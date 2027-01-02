import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CpuAnimatedIcon } from "@/components/icons/AnimatedNavIcons";
import {
  ChevronDown,
  Globe,
  Languages,
  Radio as RadioWave,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Tooltip } from "@/components/ui/Tooltip";
import { useModelStore } from "@/stores/modelStore";
import RetiredModelsNotice from "./RetiredModelsNotice";
import { ModelRow } from "./ModelRow";
import { Legend } from "./Legend";
import { useModelEntries, type Entry } from "./modelEntries";

/** Past this many models on disk, the rest fold under "Show N more". */
const YOURS_LIMIT = 5;

type FilterChip = "all" | "bilingual" | "live" | "translate";

interface ModelsSettingsProps {
  /** Where the languages are changed (General). */
  onChangeLanguages?: () => void;
}

/** Modern card-based Models (Offline Engines) view. */
export const ModelsSettings: React.FC<ModelsSettingsProps> = ({
  onChangeLanguages,
}) => {
  const { t } = useTranslation();
  const loading = useModelStore((s) => s.loading);
  const modelError = useModelStore((s) => s.error);
  const rescanning = useModelStore((s) => s.isRescanning);
  const { facts, lists } = useModelEntries();

  const [query, setQuery] = useState("");
  const [chip, setChip] = useState<FilterChip>("all");
  const [more, setMore] = useState(false);

  const searching = query.trim().length > 0 || chip !== "all";

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (e: Entry) => {
      if (chip === "bilingual" && facts.missing(e.model).includes("hi")) {
        return false;
      }
      if (chip === "live" && !e.streaming) return false;
      if (chip === "translate" && !e.translate) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q)
      );
    };
  }, [query, chip, facts]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-logo-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  const yoursFiltered = lists.yours.filter(matches);
  const fitsFiltered = lists.fits.filter(matches);
  const partialFiltered = lists.partial.filter(matches);
  const untestedFiltered = query.trim() ? lists.untested.filter(matches) : [];

  const shownYours =
    searching || more ? yoursFiltered : yoursFiltered.slice(0, YOURS_LIMIT);
  const totalAvailable = lists.fits.length + lists.partial.length;

  const chips: {
    id: FilterChip;
    label: string;
    icon?: React.ReactNode;
  }[] = [
    {
      id: "all",
      label: t("settings.models.filterAll", { defaultValue: "All" }),
    },
    {
      id: "bilingual",
      label: t("settings.models.filterEnHi", {
        defaultValue: "Hindi + English",
      }),
      icon: <Globe className="size-[11.5px]" aria-hidden="true" />,
    },
    {
      id: "live",
      label: t("modelTable.tags.preview", { defaultValue: "Live preview" }),
      icon: <RadioWave className="size-[11.5px]" aria-hidden="true" />,
    },
    {
      id: "translate",
      label: t("modelTable.tags.translate", { defaultValue: "Translates" }),
      icon: <Languages className="size-[11.5px]" aria-hidden="true" />,
    },
  ];

  const hasAnySearchHit =
    yoursFiltered.length > 0 ||
    fitsFiltered.length > 0 ||
    partialFiltered.length > 0 ||
    untestedFiltered.length > 0;

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-[6px] pb-[18px]">
      {/* Header */}
      <div
        className="help-enter mb-[14px] flex flex-none flex-wrap items-end justify-between gap-[12px] px-[4px]"
        style={{ "--stagger": 0 } as React.CSSProperties}
      >
        <div className="flex flex-col gap-0.5">
          <div
            className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: "var(--guide-models)" }}
          >
            <CpuAnimatedIcon className="h-3.5 w-3.5" />
            {t("settings.models.eyebrow", {
              defaultValue: "Offline Engines",
            })}
          </div>
          <h1 className="text-[24px] font-semibold leading-[28px] tracking-[-0.45px] text-text">
            {t("settings.models.title")}
          </h1>
          <div className="mt-[4px] flex flex-wrap items-center gap-[8px] text-[12px] text-ink-3">
            <span className="inline-flex items-center gap-[5px]">
              <span className="size-[6px] rounded-full bg-emerald-500" />
              {t("settings.models.installedCount", {
                count: lists.yours.length,
                defaultValue: "{{count}} installed",
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t("settings.models.availableCount", {
                count: totalAvailable,
                defaultValue: "{{count}} available",
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-logo-primary">
              {facts.tier === "accelerated"
                ? t("settings.models.tierGpu", {
                    defaultValue: "GPU accelerated",
                  })
                : t("settings.models.tierCpu", { defaultValue: "CPU mode" })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-[6px]">
          <Tooltip text={t("settings.models.rescan.tooltip")}>
            <button
              type="button"
              onClick={() => useModelStore.getState().rescanLocalModels()}
              disabled={rescanning}
              aria-label={t("settings.models.rescan.tooltip")}
              className="grid size-[30px] cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:border-logo-primary/50 hover:text-text disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60"
            >
              <RefreshCw
                className={`size-[13px] ${rescanning ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>
          </Tooltip>
          {onChangeLanguages && (
            <button
              type="button"
              onClick={onChangeLanguages}
              className="h-[30px] shrink-0 cursor-pointer rounded-full border border-line bg-surface px-3 text-[11.5px] font-medium text-text transition-colors hover:border-logo-primary hover:bg-secondary-container hover:text-on-secondary-container focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60"
            >
              {t("settings.models.changeLanguages")}
            </button>
          )}
        </div>
      </div>

      {/* Errors / Migration Notice */}
      <div className="mx-[4px] mb-[12px] flex-none empty:hidden">
        {modelError && (
          <Alert variant="error" contained className="mb-3">
            {modelError}
          </Alert>
        )}
        <RetiredModelsNotice />
      </div>

      {/* Unified Search & Filter Toolbar */}
      <div className="mx-[4px] mb-[16px] flex flex-none flex-col gap-[8px] rounded-[14px] border border-line bg-surface/90 p-[8px] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex min-w-0 flex-1 items-center">
          <Search
            className="pointer-events-none absolute start-[10px] size-[14px] text-ink-3"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("modelTable.search", {
              defaultValue: "Search models",
            })}
            aria-label={t("modelTable.search", {
              defaultValue: "Search models",
            })}
            className="h-[32px] w-full rounded-[9px] border border-transparent bg-background/80 ps-[32px] pe-[28px] text-[12.5px] text-text placeholder:text-ink-3 focus:border-logo-primary/50 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("settings.models.clearSearch", {
                defaultValue: "Clear search",
              })}
              className="absolute end-[8px] grid size-[18px] cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-wash hover:text-text"
            >
              <X className="size-[11px]" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-[5px]">
          {chips.map((item) => {
            const active = chip === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setChip(item.id)}
                className={`inline-flex h-[28px] cursor-pointer items-center gap-[5px] rounded-full border px-[10px] text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60 ${
                  active
                    ? "border-logo-primary/40 bg-logo-primary/15 text-logo-primary"
                    : "border-line bg-background/60 text-ink-2 hover:border-line-strong hover:text-text"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
          <div className="ms-[2px] flex items-center">
            <Legend tier={facts.tier} />
          </div>
        </div>
      </div>

      {/* Cards Feed */}
      <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-[4px] pb-[8px]">
        {/* Section 1: Installed */}
        {(shownYours.length > 0 || !searching) && (
          <section className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between px-[2px]">
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                {t("settings.models.sections.yours")}
              </h2>
              <span className="text-[10.5px] tabular-nums text-ink-3">
                {yoursFiltered.length}
              </span>
            </div>

            {shownYours.length > 0 ? (
              <div role="radiogroup" className="flex flex-col gap-[8px]">
                {shownYours.map((entry) => (
                  <ModelRow
                    key={entry.id}
                    entry={entry}
                    facts={facts}
                    selectable
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-[12px] border border-dashed border-line bg-surface/40 px-[14px] py-[14px] text-[12px] text-ink-3">
                {t("settings.models.emptyYours")}
              </p>
            )}

            {!searching && lists.yours.length > YOURS_LIMIT && (
              <button
                type="button"
                onClick={() => setMore((m) => !m)}
                className="inline-flex w-fit cursor-pointer items-center gap-[5px] rounded-full px-[10px] py-[4px] text-[11.5px] font-medium text-ink-2 transition-colors hover:bg-wash hover:text-text"
              >
                {more
                  ? t("settings.models.showFewer")
                  : t("settings.models.showMore", {
                      count: lists.yours.length - YOURS_LIMIT,
                    })}
                <ChevronDown
                  className={`size-[13px] transition-transform ${
                    more ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </section>
        )}

        {/* Section 2: Hindi + English Fits */}
        {fitsFiltered.length > 0 && (
          <section className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between px-[2px]">
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                {t("settings.models.sections.fits")}
              </h2>
              <span className="text-[10.5px] tabular-nums text-ink-3">
                {fitsFiltered.length}
              </span>
            </div>
            <div className="flex flex-col gap-[8px]">
              {fitsFiltered.map((entry) => (
                <ModelRow key={entry.id} entry={entry} facts={facts} />
              ))}
            </div>
          </section>
        )}

        {/* Section 3: English-only / Missing a language */}
        {partialFiltered.length > 0 && (
          <section className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between px-[2px]">
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                {t("modelTable.missingLanguage")}
              </h2>
              <span className="text-[10.5px] tabular-nums text-ink-3">
                {partialFiltered.length}
              </span>
            </div>
            <div className="flex flex-col gap-[8px]">
              {partialFiltered.map((entry) => (
                <ModelRow key={entry.id} entry={entry} facts={facts} />
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Untested / Custom matches when searching */}
        {searching && untestedFiltered.length > 0 && (
          <section className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between px-[2px]">
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                {t("settings.models.sections.untested")}
              </h2>
              <span className="text-[10.5px] tabular-nums text-ink-3">
                {untestedFiltered.length}
              </span>
            </div>
            <p className="px-[2px] text-[11.5px] text-ink-3">
              {t("settings.models.untestedNote")}
            </p>
            <div className="flex flex-col gap-[8px]">
              {untestedFiltered.map((entry) => (
                <ModelRow key={entry.id} entry={entry} facts={facts} />
              ))}
            </div>
          </section>
        )}

        {/* Empty Search State */}
        {searching && !hasAnySearchHit && (
          <div className="flex flex-col items-center gap-[8px] rounded-[14px] border border-dashed border-line bg-surface/40 px-[16px] py-[28px] text-center">
            <p className="text-[13px] font-medium text-text">
              {t("settings.models.noMatches", {
                defaultValue: "No models match your search or filter.",
              })}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setChip("all");
              }}
              className="cursor-pointer rounded-full border border-line bg-background px-[12px] py-[4px] text-[11.5px] font-medium text-logo-primary hover:border-logo-primary/50"
            >
              {t("settings.models.resetFilters", {
                defaultValue: "Reset filters",
              })}
            </button>
          </div>
        )}

        {!searching && lists.untested.length > 0 && (
          <p className="px-[4px] text-[11.5px] text-ink-3">
            {t("settings.models.untestedHidden", {
              count: lists.untested.length,
            })}
          </p>
        )}
      </div>
    </div>
  );
};
