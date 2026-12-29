import { GlassEffectContainer, Host, Rectangle } from "@expo/ui/swift-ui";
import { glassEffect } from "@expo/ui/swift-ui/modifiers";
import { StyleSheet } from "react-native";

// Experimental: a simple Liquid Glass backdrop behind the chips row,
// capsule-shaped to match each chip. `pointerEvents="none"` so it's purely
// decorative — all taps still go to the chips rendered on top of it.
// iOS 26+ only; older iOS falls back to whatever SwiftUI renders without
// Liquid Glass support (should degrade gracefully, but wasn't verified on
// an old-iOS device).
export function GlassBackground() {
  return (
    <Host style={StyleSheet.absoluteFill} pointerEvents="none">
      <GlassEffectContainer>
        <Rectangle modifiers={[glassEffect({ shape: "capsule" })]} />
      </GlassEffectContainer>
    </Host>
  );
}
