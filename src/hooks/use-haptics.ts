import { useCallback } from "react";

import { HapticsService } from "@/services/device/haptics";

import { usePreferences } from "./use-preferences";

export function useHaptics() {
  const { hapticsEnabled } = usePreferences();

  const performSelectFeedback = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performSelectFeedback();
  }, [hapticsEnabled]);

  const performDragFeedback = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performDragFeedback();
  }, [hapticsEnabled]);

  const performLightImpactFeedback = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performLightImpactFeedback();
  }, [hapticsEnabled]);

  const performReleaseFeedback = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performReleaseFeedback();
  }, [hapticsEnabled]);

  const performImpactFeedback = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performImpactFeedback();
  }, [hapticsEnabled]);

  const performConfirmFeedback = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performConfirmFeedback();
  }, [hapticsEnabled]);

  const notifySuccess = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performSuccessNotificationFeedback();
  }, [hapticsEnabled]);

  const notifyFailure = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performFailureNotificationFeedback();
  }, [hapticsEnabled]);

  const notifyWarning = useCallback(() => {
    if (!hapticsEnabled) {
      return;
    }

    HapticsService.performWarningNotificationFeedback();
  }, [hapticsEnabled]);

  return {
    performSelectFeedback,
    performDragFeedback,
    performReleaseFeedback,
    performImpactFeedback,
    performLightImpactFeedback,
    performConfirmFeedback,
    notifySuccess,
    notifyFailure,
    notifyWarning,
  };
}
