import { Button, Host, Image, LazyHStack, ScrollView } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  Animation,
  animation,
  buttonBorderShape,
  buttonStyle,
  padding,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { useCallback } from "react";

import { useHaptics } from "@/hooks/use-haptics";
import { useTheme } from "@/hooks/use-theme";

import type { CategoryChipOption, CategoryChipsProps } from "./types";

export type { CategoryChipOption } from "./types";

type Props = CategoryChipsProps;

const SELECTION_ANIMATION = Animation.easeInOut({ duration: 0.18 });

// Experimental: native SwiftUI row (ScrollView + LazyHStack + Button) via
// @expo/ui/swift-ui, so the chips get the real Liquid Glass button style
// (`buttonStyle("glass"/"glassProminent")`) instead of an RN approximation
// — not verified on a device/simulator (no macOS/Xcode in this
// environment). `@expo/ui`'s `swift-ui` module was already tried once in
// this repo for `Dialog`'s alert and dropped due to a view-controller
// anchoring issue — that was about `.alert()` presentation, unrelated to
// these view modifiers, but it's a reminder this library has had rough
// edges here before.
export function CategoryChips({
  options,
  selectedId,
  onSelect,
  onAddPress,
  addAccessibilityLabel,
}: Props) {
  const { theme, resolvedThemeOption } = useTheme();
  const { performSelectFeedback } = useHaptics();

  const selectedTint =
    resolvedThemeOption === "light"
      ? theme.colors.accent.default
      : theme.colors.accent.content;

  const handleChipPress = useCallback(
    (option: CategoryChipOption) => {
      if (option.id === selectedId) {
        return;
      }

      performSelectFeedback();
      onSelect(option.id);
    },
    [selectedId, onSelect, performSelectFeedback],
  );

  const handleAddPress = useCallback(() => {
    performSelectFeedback();
    onAddPress();
  }, [performSelectFeedback, onAddPress]);

  return (
    <Host style={{ height: theme.size[9] + theme.spacing[3] * 2 }}>
      <ScrollView axes="horizontal" showsIndicators={false}>
        <LazyHStack
          spacing={theme.spacing[2]}
          alignment="center"
          modifiers={[
            padding({
              horizontal: theme.spacing[4],
              vertical: theme.spacing[3],
            }),
          ]}
        >
          <LazyHStack.ForEach
            data={options}
            keyExtractor={(option) => option.id}
          >
            {({ item }) => {
              const selected = item.id === selectedId;

              return (
                <Button
                  label={item.label}
                  onPress={() => handleChipPress(item)}
                  modifiers={[
                    buttonStyle(selected ? "glassProminent" : "glass"),
                    buttonBorderShape("capsule"),
                    ...(selected ? [tint(selectedTint)] : []),
                    animation(SELECTION_ANIMATION, selected),
                  ]}
                />
              );
            }}
          </LazyHStack.ForEach>

          <Button
            onPress={handleAddPress}
            modifiers={[
              buttonStyle("glass"),
              buttonBorderShape("circle"),
              accessibilityLabel(addAccessibilityLabel),
            ]}
          >
            <Image systemName="plus" />
          </Button>
        </LazyHStack>
      </ScrollView>
    </Host>
  );
}
