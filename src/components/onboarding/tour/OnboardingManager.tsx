import React, { useEffect, useRef } from "react";
import type { SidebarSection } from "@/components/Sidebar";
import { useSettings } from "@/hooks/useSettings";
import { WelcomeScreen } from "./WelcomeScreen";
import { ProductTour } from "./ProductTour";
import { CompletionScreen } from "./CompletionScreen";
import { extractTourSnapshot, useTourStore } from "./tourStore";

interface OnboardingManagerProps {
  activeSection: SidebarSection;
  onSectionChange: (section: SidebarSection) => void;
}

export const OnboardingManager: React.FC<OnboardingManagerProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const { settings, updateSetting } = useSettings();
  const {
    mode,
    snapshot,
    startTour,
    setSnapshot,
    skipTour,
    closeCompletion,
    markCompletedAndClose,
  } = useTourStore();

  // Capture a settings snapshot whenever tour mode becomes active without one.
  const capturedRef = useRef(false);
  useEffect(() => {
    if (mode === "tour" && settings && !snapshot && !capturedRef.current) {
      capturedRef.current = true;
      setSnapshot(extractTourSnapshot(settings));
    }
    if (mode !== "tour") {
      capturedRef.current = false;
    }
  }, [mode, settings, snapshot, setSnapshot]);

  const restoreSnapshot = async () => {
    if (!snapshot || !settings) return;
    const current = extractTourSnapshot(settings);
    const keys = Object.keys(snapshot) as Array<keyof typeof snapshot>;
    for (const key of keys) {
      if (snapshot[key] !== current[key]) {
        await updateSetting(key, snapshot[key] as never);
      }
    }
  };

  if (mode === "welcome") {
    return (
      <WelcomeScreen
        onStartTour={() =>
          startTour("all", settings ? extractTourSnapshot(settings) : null)
        }
        onExploreOnMyOwn={skipTour}
        onOpenTutorials={() => {
          skipTour();
          onSectionChange("tutorials");
        }}
      />
    );
  }

  if (mode === "tour") {
    return (
      <ProductTour
        activeSection={activeSection}
        onSectionChange={onSectionChange}
      />
    );
  }

  if (mode === "complete") {
    return (
      <CompletionScreen
        onApplyAndStart={() => {
          markCompletedAndClose();
          onSectionChange("general");
        }}
        onApplyAndReview={() => {
          closeCompletion();
        }}
        onRestoreAndReview={() => {
          void restoreSnapshot().finally(() => {
            closeCompletion();
          });
        }}
      />
    );
  }

  return null;
};
