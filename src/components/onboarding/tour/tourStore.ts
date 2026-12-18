import { create } from "zustand";
import type { AppSettings } from "@/bindings";
import { getStepsForSectionFilter, type TourSectionId } from "./tourCatalog";

export type TourStatus = "unseen" | "active" | "completed" | "skipped";
export type TourModalMode = "welcome" | "tour" | "complete" | null;

export type TourSettingsSnapshot = Pick<
  AppSettings,
  | "selected_model"
  | "autostart_enabled"
  | "start_hidden"
  | "show_tray_icon"
  | "overlay_style"
  | "overlay_position"
  | "model_unload_timeout"
  | "paste_method"
  | "clipboard_handling"
  | "auto_submit"
  | "vad_enabled"
  | "long_form_chunking"
  | "append_trailing_space"
  | "filler_word_removal_enabled"
  | "smart_list_formatting_enabled"
  | "developer_mode_enabled"
  | "voice_punctuation_enabled"
  | "post_process_enabled"
  | "experimental_enabled"
  | "shortcut_activation"
  | "mute_while_recording"
  | "audio_feedback"
  | "theme"
  | "show_whats_new_on_update"
>;

interface PersistedTour {
  status: TourStatus;
  sectionFilter: "all" | TourSectionId;
  stepIndex: number;
  visitedStepIds: string[];
  completedSections: TourSectionId[];
}

interface TourStoreState extends PersistedTour {
  mode: TourModalMode;
  snapshot: TourSettingsSnapshot | null;

  openWelcome: () => void;
  startTour: (
    sectionFilter?: "all" | TourSectionId,
    snapshot?: TourSettingsSnapshot | null,
  ) => void;
  setSnapshot: (snapshot: TourSettingsSnapshot) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  skipSection: () => void;
  skipTour: () => void;
  restartTour: () => void;
  finishTour: () => void;
  closeCompletion: () => void;
  markCompletedAndClose: () => void;
}

const STORAGE_KEY = "sayro.productTour.v1";

const DEFAULT_PERSISTED: PersistedTour = {
  status: "unseen",
  sectionFilter: "all",
  stepIndex: 0,
  visitedStepIds: [],
  completedSections: [],
};

const loadPersisted = (): PersistedTour => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedTour>;
    const validStatus: TourStatus[] = [
      "unseen",
      "active",
      "completed",
      "skipped",
    ];
    return {
      status: validStatus.includes(parsed.status as TourStatus)
        ? (parsed.status as TourStatus)
        : "unseen",
      sectionFilter: parsed.sectionFilter ?? "all",
      stepIndex:
        typeof parsed.stepIndex === "number" && parsed.stepIndex >= 0
          ? parsed.stepIndex
          : 0,
      visitedStepIds: Array.isArray(parsed.visitedStepIds)
        ? parsed.visitedStepIds.filter((x) => typeof x === "string")
        : [],
      completedSections: Array.isArray(parsed.completedSections)
        ? (parsed.completedSections as TourSectionId[])
        : [],
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
};

const savePersisted = (state: TourStoreState) => {
  const payload: PersistedTour = {
    status: state.status,
    sectionFilter: state.sectionFilter,
    stepIndex: state.stepIndex,
    visitedStepIds: state.visitedStepIds,
    completedSections: state.completedSections,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
};

export const extractTourSnapshot = (
  settings: AppSettings,
): TourSettingsSnapshot => ({
  selected_model: settings.selected_model,
  autostart_enabled: settings.autostart_enabled,
  start_hidden: settings.start_hidden,
  show_tray_icon: settings.show_tray_icon,
  overlay_style: settings.overlay_style,
  overlay_position: settings.overlay_position,
  model_unload_timeout: settings.model_unload_timeout,
  paste_method: settings.paste_method,
  clipboard_handling: settings.clipboard_handling,
  auto_submit: settings.auto_submit,
  vad_enabled: settings.vad_enabled,
  long_form_chunking: settings.long_form_chunking,
  append_trailing_space: settings.append_trailing_space,
  filler_word_removal_enabled: settings.filler_word_removal_enabled,
  smart_list_formatting_enabled: settings.smart_list_formatting_enabled,
  developer_mode_enabled: settings.developer_mode_enabled,
  voice_punctuation_enabled: settings.voice_punctuation_enabled,
  post_process_enabled: settings.post_process_enabled,
  experimental_enabled: settings.experimental_enabled,
  shortcut_activation: settings.shortcut_activation,
  mute_while_recording: settings.mute_while_recording,
  audio_feedback: settings.audio_feedback,
  theme: settings.theme,
  show_whats_new_on_update: settings.show_whats_new_on_update,
});

export const useTourStore = create<TourStoreState>()((set, get) => ({
  ...loadPersisted(),
  mode: null,
  snapshot: null,

  openWelcome: () => {
    set({ mode: "welcome" });
  },

  startTour: (sectionFilter = "all", snapshot = null) => {
    const steps = getStepsForSectionFilter(sectionFilter);
    const first = steps[0];
    set((state) => {
      const next: TourStoreState = {
        ...state,
        status: "active",
        mode: "tour",
        sectionFilter,
        stepIndex: 0,
        snapshot: snapshot ?? state.snapshot,
        visitedStepIds: first
          ? Array.from(new Set([...state.visitedStepIds, first.id]))
          : state.visitedStepIds,
      };
      savePersisted(next);
      return next;
    });
  },

  setSnapshot: (snapshot) => {
    set({ snapshot });
  },

  nextStep: () => {
    const state = get();
    const steps = getStepsForSectionFilter(state.sectionFilter);
    const current = steps[state.stepIndex];
    const nextIdx = state.stepIndex + 1;

    if (nextIdx >= steps.length) {
      const doneSections = current
        ? Array.from(new Set([...state.completedSections, current.section]))
        : state.completedSections;
      set((s) => {
        const next: TourStoreState = {
          ...s,
          status: "completed",
          mode: "complete",
          completedSections: doneSections,
        };
        savePersisted(next);
        return next;
      });
      return;
    }

    const nextStep = steps[nextIdx];
    const finishedSection =
      current && nextStep && current.section !== nextStep.section
        ? Array.from(new Set([...state.completedSections, current.section]))
        : state.completedSections;

    set((s) => {
      const next: TourStoreState = {
        ...s,
        stepIndex: nextIdx,
        completedSections: finishedSection,
        visitedStepIds: nextStep
          ? Array.from(new Set([...s.visitedStepIds, nextStep.id]))
          : s.visitedStepIds,
      };
      savePersisted(next);
      return next;
    });
  },

  prevStep: () => {
    const state = get();
    if (state.stepIndex <= 0) return;
    const steps = getStepsForSectionFilter(state.sectionFilter);
    const prevIdx = state.stepIndex - 1;
    const prevStep = steps[prevIdx];
    set((s) => {
      const next: TourStoreState = {
        ...s,
        stepIndex: prevIdx,
        visitedStepIds: prevStep
          ? Array.from(new Set([...s.visitedStepIds, prevStep.id]))
          : s.visitedStepIds,
      };
      savePersisted(next);
      return next;
    });
  },

  goToStep: (index) => {
    const state = get();
    const steps = getStepsForSectionFilter(state.sectionFilter);
    const clamped = Math.max(0, Math.min(index, steps.length - 1));
    const target = steps[clamped];
    set((s) => {
      const next: TourStoreState = {
        ...s,
        stepIndex: clamped,
        visitedStepIds: target
          ? Array.from(new Set([...s.visitedStepIds, target.id]))
          : s.visitedStepIds,
      };
      savePersisted(next);
      return next;
    });
  },

  skipSection: () => {
    const state = get();
    const steps = getStepsForSectionFilter(state.sectionFilter);
    const current = steps[state.stepIndex];
    if (!current) return;
    const nextSectionIdx = steps.findIndex(
      (step, idx) => idx > state.stepIndex && step.section !== current.section,
    );
    if (nextSectionIdx === -1) {
      get().finishTour();
      return;
    }
    const target = steps[nextSectionIdx];
    set((s) => {
      const next: TourStoreState = {
        ...s,
        stepIndex: nextSectionIdx,
        visitedStepIds: Array.from(new Set([...s.visitedStepIds, target.id])),
      };
      savePersisted(next);
      return next;
    });
  },

  skipTour: () => {
    set((s) => {
      const next: TourStoreState = {
        ...s,
        status: s.status === "completed" ? "completed" : "skipped",
        mode: null,
        snapshot: null,
      };
      savePersisted(next);
      return next;
    });
  },

  restartTour: () => {
    const state = get();
    const steps = getStepsForSectionFilter(state.sectionFilter);
    const first = steps[0];
    set((s) => {
      const next: TourStoreState = {
        ...s,
        status: "active",
        mode: "tour",
        stepIndex: 0,
        visitedStepIds: first ? [first.id] : [],
        completedSections: [],
      };
      savePersisted(next);
      return next;
    });
  },

  finishTour: () => {
    const state = get();
    const steps = getStepsForSectionFilter(state.sectionFilter);
    const touchedSections = Array.from(
      new Set([
        ...state.completedSections,
        ...steps
          .filter((step) => state.visitedStepIds.includes(step.id))
          .map((step) => step.section),
      ]),
    );
    set((s) => {
      const next: TourStoreState = {
        ...s,
        status: "completed",
        mode: "complete",
        completedSections: touchedSections,
      };
      savePersisted(next);
      return next;
    });
  },

  closeCompletion: () => {
    set((s) => {
      const next: TourStoreState = {
        ...s,
        status: "completed",
        mode: null,
        snapshot: null,
      };
      savePersisted(next);
      return next;
    });
  },

  markCompletedAndClose: () => {
    set((s) => {
      const next: TourStoreState = {
        ...s,
        status: "completed",
        mode: null,
        snapshot: null,
      };
      savePersisted(next);
      return next;
    });
  },
}));
