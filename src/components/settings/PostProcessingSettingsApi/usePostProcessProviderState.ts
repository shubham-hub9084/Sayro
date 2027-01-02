import { useCallback, useMemo, useRef, useState } from "react";
import { useSettings } from "../../../hooks/useSettings";
import { useSettingsStore } from "../../../stores/settingsStore";
import {
  commands,
  type PostProcessApiFormat,
  type PostProcessProvider,
} from "@/bindings";
import type { ModelOption } from "./types";
import type { DropdownOption } from "../../ui/Dropdown";

type PostProcessProviderState = {
  providerOptions: DropdownOption[];
  selectedProviderId: string;
  selectedProvider: PostProcessProvider | undefined;
  isCustomProvider: boolean;
  isOllamaProvider: boolean;
  isAppleProvider: boolean;
  appleIntelligenceUnavailable: boolean;
  baseUrl: string;
  handleBaseUrlChange: (value: string) => void;
  isBaseUrlUpdating: boolean;
  apiFormat: PostProcessApiFormat;
  handleApiFormatChange: (value: PostProcessApiFormat) => void;
  isApiFormatUpdating: boolean;
  apiKey: string;
  handleApiKeyChange: (value: string) => void;
  isApiKeyUpdating: boolean;
  model: string;
  handleModelChange: (value: string) => void;
  modelOptions: ModelOption[];
  isModelUpdating: boolean;
  isFetchingModels: boolean;
  connectionStatus: "idle" | "testing" | "connected" | "error";
  handleTestConnection: () => void;
  handleProviderSelect: (providerId: string) => void;
  handleModelSelect: (value: string) => void;
  handleModelCreate: (value: string) => void;
  handleRefreshModels: () => void;
};

const APPLE_PROVIDER_ID = "apple_intelligence";

const RECOMMENDED_MODELS_BY_PROVIDER: Record<string, string[]> = {
  groq: [
    "llama-3.1-8b-instant",
    "qwen/qwen3.8-27b",
    "qwen/qwen3-32b",
    "openai/gpt-oss-20b",
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-120b",
  ],
  gemini: [
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ],
  ollama: ["qwen2.5:3b", "llama3.2:3b", "gemma3:4b"],
  openai: ["gpt-4o-mini", "gpt-4.1-mini", "gpt-4.1-nano"],
  anthropic: ["claude-3-5-haiku-latest", "claude-haiku-4-5"],
  openrouter: ["openai/gpt-4o-mini", "meta-llama/llama-3.1-8b-instruct"],
  cerebras: ["llama3.1-8b", "llama-3.3-70b"],
};

const NON_CHAT_MODEL_PATTERN =
  /(whisper|orpheus|prompt-guard|safeguard|tts|embedding|moderation|rerank|dall-e|sora)/i;

const pickDefaultModel = (providerId: string, models: string[]): string => {
  const preferred = RECOMMENDED_MODELS_BY_PROVIDER[providerId] ?? [];
  for (const candidate of preferred) {
    const match = models.find((m) => m === candidate);
    if (match) return match;
  }
  const firstChatModel = models.find((m) => !NON_CHAT_MODEL_PATTERN.test(m));
  return firstChatModel ?? models[0] ?? "";
};

export const usePostProcessProviderState = (): PostProcessProviderState => {
  const {
    settings,
    isUpdating,
    setPostProcessProvider,
    updatePostProcessBaseUrl,
    updatePostProcessApiFormat,
    updatePostProcessApiKey,
    updatePostProcessModel,
    fetchPostProcessModels,
    postProcessModelOptions,
  } = useSettings();

  // Settings are guaranteed to have providers after migration
  const providers = settings?.post_process_providers || [];

  const selectedProviderId = useMemo(() => {
    return settings?.post_process_provider_id || providers[0]?.id || "openai";
  }, [providers, settings?.post_process_provider_id]);

  const selectedProvider = useMemo(() => {
    return (
      providers.find((provider) => provider.id === selectedProviderId) ||
      providers[0]
    );
  }, [providers, selectedProviderId]);

  const isAppleProvider = selectedProvider?.id === APPLE_PROVIDER_ID;
  const [appleIntelligenceUnavailable, setAppleIntelligenceUnavailable] =
    useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "testing" | "connected" | "error"
  >("idle");
  const fetchSeqRef = useRef(0);

  // Use settings directly as single source of truth
  const baseUrl = selectedProvider?.base_url ?? "";
  const apiFormat = selectedProvider?.api_format ?? "openai";
  const apiKey = settings?.post_process_api_keys?.[selectedProviderId] ?? "";
  const model = settings?.post_process_models?.[selectedProviderId] ?? "";

  const providerOptions = useMemo<DropdownOption[]>(() => {
    return providers.map((provider) => ({
      value: provider.id,
      label: provider.label,
    }));
  }, [providers]);

  const fetchAndEnsureModel = useCallback(
    async (providerId: string, resetIfInvalid = false) => {
      const seq = ++fetchSeqRef.current;
      setConnectionStatus("testing");
      const models = await fetchPostProcessModels(providerId);
      if (seq !== fetchSeqRef.current) return;
      setConnectionStatus(models.length > 0 ? "connected" : "error");
      const latestSettings = useSettingsStore.getState().settings;
      const currentModel = (
        latestSettings?.post_process_models?.[providerId] ?? ""
      ).trim();
      const shouldSelect =
        models.length > 0 &&
        (!currentModel || (resetIfInvalid && !models.includes(currentModel)));
      if (shouldSelect) {
        const picked = pickDefaultModel(providerId, models);
        if (picked) {
          void updatePostProcessModel(providerId, picked);
        }
      }
    },
    [fetchPostProcessModels, updatePostProcessModel],
  );

  const handleProviderSelect = useCallback(
    async (providerId: string) => {
      // Clear error state and invalidate any in-flight model fetch.
      fetchSeqRef.current += 1;
      setAppleIntelligenceUnavailable(false);
      setConnectionStatus("idle");

      if (providerId === selectedProviderId) return;

      // Check Apple Intelligence availability before selecting
      if (providerId === APPLE_PROVIDER_ID) {
        try {
          const available = await commands.checkAppleIntelligenceAvailable();
          if (!available) {
            setAppleIntelligenceUnavailable(true);
          }
        } catch (err) {
          console.warn("Apple Intelligence check failed:", err);
          setAppleIntelligenceUnavailable(true);
        }
      }

      await setPostProcessProvider(providerId);

      // Auto-fetch available models for the new provider so the model dropdown
      // reflects what's actually valid. Without this, a stale model value from
      // a previous provider/base_url can persist and silently 404 at runtime.
      // Skip when the provider isn't configured yet (no API key / empty base URL)
      // to avoid unnecessary backend errors.
      if (providerId !== APPLE_PROVIDER_ID) {
        const provider = providers.find((p) => p.id === providerId);
        const apiKey = settings?.post_process_api_keys?.[providerId] ?? "";
        const hasBaseUrl = (provider?.base_url ?? "").trim() !== "";
        const hasApiKey = apiKey.trim() !== "";

        if (
          provider?.id === "custom" || provider?.id === "ollama"
            ? hasBaseUrl
            : hasApiKey
        ) {
          void fetchAndEnsureModel(providerId);
        }
      }
    },
    [
      selectedProviderId,
      setPostProcessProvider,
      fetchAndEnsureModel,
      providers,
      settings,
    ],
  );

  const handleBaseUrlChange = useCallback(
    async (value: string) => {
      if (!selectedProvider || selectedProvider.id !== "custom") {
        return;
      }
      const trimmed = value.trim();
      if (trimmed && trimmed !== baseUrl) {
        await updatePostProcessBaseUrl(selectedProvider.id, trimmed);
        void fetchAndEnsureModel(selectedProvider.id, true);
      }
    },
    [selectedProvider, baseUrl, updatePostProcessBaseUrl, fetchAndEnsureModel],
  );

  const handleApiFormatChange = useCallback(
    (value: PostProcessApiFormat) => {
      if (value !== apiFormat) {
        void updatePostProcessApiFormat(selectedProviderId, value);
      }
    },
    [apiFormat, selectedProviderId, updatePostProcessApiFormat],
  );

  const handleApiKeyChange = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (trimmed !== apiKey) {
        await updatePostProcessApiKey(selectedProviderId, trimmed);
        if (trimmed !== "" && !isAppleProvider) {
          void fetchAndEnsureModel(selectedProviderId, true);
        }
      }
    },
    [
      apiKey,
      selectedProviderId,
      updatePostProcessApiKey,
      isAppleProvider,
      fetchAndEnsureModel,
    ],
  );

  const handleModelChange = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (trimmed !== model) {
        void updatePostProcessModel(selectedProviderId, trimmed);
      }
    },
    [model, selectedProviderId, updatePostProcessModel],
  );

  const handleModelSelect = useCallback(
    (value: string) => {
      void updatePostProcessModel(selectedProviderId, value.trim());
    },
    [selectedProviderId, updatePostProcessModel],
  );

  const handleModelCreate = useCallback(
    (value: string) => {
      void updatePostProcessModel(selectedProviderId, value);
    },
    [selectedProviderId, updatePostProcessModel],
  );

  const handleRefreshModels = useCallback(() => {
    if (isAppleProvider) return;
    void fetchAndEnsureModel(selectedProviderId);
  }, [fetchAndEnsureModel, isAppleProvider, selectedProviderId]);

  const handleTestConnection = useCallback(() => {
    if (isAppleProvider) return;
    void fetchAndEnsureModel(selectedProviderId, false);
  }, [fetchAndEnsureModel, isAppleProvider, selectedProviderId]);

  const availableModelsRaw = postProcessModelOptions[selectedProviderId] || [];

  const modelOptions = useMemo<ModelOption[]>(() => {
    const seen = new Set<string>();
    const options: ModelOption[] = [];

    const upsert = (value: string | null | undefined) => {
      const trimmed = value?.trim();
      if (!trimmed || seen.has(trimmed)) return;
      seen.add(trimmed);
      options.push({ value: trimmed, label: trimmed });
    };

    // Add available models from API
    for (const candidate of availableModelsRaw) {
      upsert(candidate);
    }

    // Ensure current model is in the list
    upsert(model);

    return options;
  }, [availableModelsRaw, model]);

  const isBaseUrlUpdating = isUpdating(
    `post_process_base_url:${selectedProviderId}`,
  );
  const isApiFormatUpdating = isUpdating(
    `post_process_api_format:${selectedProviderId}`,
  );
  const isApiKeyUpdating = isUpdating(
    `post_process_api_key:${selectedProviderId}`,
  );
  const isModelUpdating = isUpdating(
    `post_process_model:${selectedProviderId}`,
  );
  const isFetchingModels = isUpdating(
    `post_process_models_fetch:${selectedProviderId}`,
  );

  const isCustomProvider = selectedProvider?.id === "custom";
  const isOllamaProvider =
    selectedProvider?.id === "ollama" ||
    (isCustomProvider && baseUrl.includes(":11434"));

  return {
    providerOptions,
    selectedProviderId,
    selectedProvider,
    isCustomProvider,
    isOllamaProvider,
    isAppleProvider,
    appleIntelligenceUnavailable,
    baseUrl,
    handleBaseUrlChange,
    isBaseUrlUpdating,
    apiFormat,
    handleApiFormatChange,
    isApiFormatUpdating,
    apiKey,
    handleApiKeyChange,
    isApiKeyUpdating,
    model,
    handleModelChange,
    modelOptions,
    isModelUpdating,
    isFetchingModels,
    connectionStatus,
    handleTestConnection,
    handleProviderSelect,
    handleModelSelect,
    handleModelCreate,
    handleRefreshModels,
  };
};
