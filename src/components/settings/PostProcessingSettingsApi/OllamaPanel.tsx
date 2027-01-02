import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import {
  Check,
  Download,
  ExternalLink,
  HardDrive,
  Loader2,
  Play,
  RefreshCw,
} from "lucide-react";
import { Button } from "../../ui/Button";
import { Alert } from "../../ui/Alert";

interface OllamaStatus {
  installed: boolean;
  running: boolean;
  binary_path: string | null;
  models: string[];
}

interface OllamaPullProgress {
  model: string;
  status: string;
  completed: number;
  total: number;
  percentage: number;
}

interface RecommendedOllamaModel {
  id: string;
  size: string;
  noteKey: string;
  noteFallback: string;
}

const RECOMMENDED_OLLAMA_MODELS: RecommendedOllamaModel[] = [
  {
    id: "qwen2.5:3b",
    size: "~1.9 GB",
    noteKey: "settings.postProcessing.ollama.modelQwen",
    noteFallback: "Best offline Hindi & Hinglish",
  },
  {
    id: "llama3.2:3b",
    size: "~2.0 GB",
    noteKey: "settings.postProcessing.ollama.modelLlama",
    noteFallback: "Fast English & cleanup",
  },
  {
    id: "gemma3:4b",
    size: "~3.3 GB",
    noteKey: "settings.postProcessing.ollama.modelGemma",
    noteFallback: "High multilingual accuracy",
  },
];

interface OllamaPanelProps {
  selectedModel: string;
  onSelectModel: (model: string) => void;
  onModelsUpdated: () => void;
}

export const OllamaPanel: React.FC<OllamaPanelProps> = ({
  selectedModel,
  onSelectModel,
  onModelsUpdated,
}) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<OllamaStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [starting, setStarting] = useState(false);
  const [pulling, setPulling] = useState<string | null>(null);
  const [progress, setProgress] = useState<OllamaPullProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    setChecking(true);
    setError(null);
    try {
      const next = await invoke<OllamaStatus>("get_ollama_status");
      setStatus(next);
      if (next.running) {
        onModelsUpdated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setChecking(false);
    }
  }, [onModelsUpdated]);

  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  useEffect(() => {
    const unlisten = listen<OllamaPullProgress>(
      "ollama-pull-progress",
      (event) => {
        setProgress(event.payload);
      },
    );
    return () => {
      void unlisten.then((fn) => fn());
    };
  }, []);

  const handleStart = async () => {
    setStarting(true);
    setError(null);
    try {
      const next = await invoke<OllamaStatus>("start_ollama_server");
      setStatus(next);
      onModelsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setStarting(false);
    }
  };

  const handlePull = async (modelId: string) => {
    setPulling(modelId);
    setProgress({
      model: modelId,
      status: "starting",
      completed: 0,
      total: 0,
      percentage: 0,
    });
    setError(null);
    try {
      const pulled = await invoke<string>("pull_ollama_model", {
        model: modelId,
      });
      await checkStatus();
      onSelectModel(pulled);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPulling(null);
      setProgress(null);
    }
  };

  const installedModels = status?.models ?? [];
  const isInstalled = (id: string) =>
    installedModels.some(
      (m) =>
        m === id || m.startsWith(`${id}-`) || (id.includes(":") && m === id),
    );

  return (
    <div className="px-4 py-3.5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <HardDrive
            className="w-4 h-4 shrink-0 text-ink-3"
            aria-hidden="true"
          />
          <span className="text-[13px] font-semibold text-text">
            {t("settings.postProcessing.ollama.title", {
              defaultValue: "Local Ollama (100% Offline & Private)",
            })}
          </span>
          {status && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                status.running
                  ? "bg-moss-wash text-moss"
                  : status.installed
                    ? "bg-warning-wash text-warning"
                    : "bg-wash text-ink-3"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  status.running
                    ? "bg-moss"
                    : status.installed
                      ? "bg-warning"
                      : "bg-ink-3"
                }`}
              />
              {status.running
                ? t("settings.postProcessing.ollama.statusRunning", {
                    defaultValue: "Running",
                  })
                : status.installed
                  ? t("settings.postProcessing.ollama.statusStopped", {
                      defaultValue: "Stopped",
                    })
                  : t("settings.postProcessing.ollama.statusMissing", {
                      defaultValue: "Not installed",
                    })}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {status && !status.installed && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => void openUrl("https://ollama.com/download")}
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
              {t("settings.postProcessing.ollama.downloadApp", {
                defaultValue: "Download Ollama",
              })}
            </Button>
          )}
          {status && status.installed && !status.running && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={starting}
              onClick={() => void handleStart()}
            >
              {starting ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 mr-1.5" />
              )}
              {t("settings.postProcessing.ollama.start", {
                defaultValue: "Start Ollama",
              })}
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={checking || starting}
            onClick={() => void checkStatus()}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </div>

      <p className="text-[12px] text-ink-3 leading-[1.45]">
        {t("settings.postProcessing.ollama.description", {
          defaultValue:
            "Runs on your own PC at localhost:11434 with no API key and no internet needed after downloading a model.",
        })}
      </p>

      {error && (
        <Alert variant="error" contained>
          {error}
        </Alert>
      )}

      {status?.running && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {RECOMMENDED_OLLAMA_MODELS.map((item) => {
            const installed = isInstalled(item.id);
            const active = selectedModel === item.id;
            const isPulling = pulling === item.id;
            const pct = isPulling ? Math.round(progress?.percentage ?? 0) : 0;

            return (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-[10px] border p-2.5 flex flex-col justify-between gap-2 transition-colors ${
                  active
                    ? "border-logo-primary/50 bg-secondary-container/40"
                    : "border-line bg-background/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[12.5px] font-semibold text-text truncate">
                      {item.id}
                    </span>
                    <span className="text-[10px] text-ink-3 shrink-0 tabular-nums">
                      {item.size}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-ink-3">
                    {t(item.noteKey, { defaultValue: item.noteFallback })}
                  </p>
                </div>

                {installed ? (
                  <button
                    type="button"
                    onClick={() => onSelectModel(item.id)}
                    className={`inline-flex h-7 w-full cursor-pointer items-center justify-center gap-1 rounded-[7px] text-[11px] font-semibold transition-colors ${
                      active
                        ? "bg-logo-primary text-white"
                        : "border border-line bg-surface text-text hover:border-logo-primary/50"
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {active
                      ? t("settings.postProcessing.ollama.active", {
                          defaultValue: "Active",
                        })
                      : t("settings.postProcessing.ollama.use", {
                          defaultValue: "Use",
                        })}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pulling !== null}
                    onClick={() => void handlePull(item.id)}
                    className="inline-flex h-7 w-full cursor-pointer items-center justify-center gap-1 rounded-[7px] bg-logo-primary text-[11px] font-semibold text-white transition-opacity disabled:cursor-default disabled:opacity-60"
                  >
                    {isPulling ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span className="tabular-nums">{pct}%</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3 h-3" />
                        {t("settings.postProcessing.ollama.pull", {
                          defaultValue: "Download",
                        })}
                      </>
                    )}
                  </button>
                )}

                {isPulling && (
                  <div className="absolute inset-x-0 bottom-0 h-[3px] bg-line/70">
                    <div
                      className="h-full bg-logo-primary transition-[width] duration-200"
                      style={{ width: `${Math.max(2, pct)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
