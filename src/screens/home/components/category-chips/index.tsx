import {
  LegendList,
  type LegendListRef,
  type LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef } from "react";
import { Platform, View } from "react-native";

import { IconButton } from "@/components/ui/icon-button";

import { useHaptics } from "@/hooks/use-haptics";
import { useStyles } from "@/hooks/use-styles";

import { Chip } from "./components/chip";
import { GlassBackground } from "./components/glass-background";
import { getStyles } from "./styles";

export type CategoryChipOption = {
  id: string;
  label: string;
};

type Props = {
  options: CategoryChipOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAddPress: () => void;
  addAccessibilityLabel: string;
};

// Android only: same reasoning as the chips themselves — the row scrolls,
// so the "+" button shouldn't ripple on the first touch of a flick, and
// its hit area shouldn't overlap the last chip's.
const ANDROID_PRESS_DELAY = 200;
const ANDROID_HIT_SLOP = { top: 8, bottom: 8, left: 4, right: 4 };

function ItemSeparator() {
  const { styles } = useStyles(getStyles);

  return <View style={styles.separator} />;
}

export function CategoryChips({
  options,
  selectedId,
  onSelect,
  onAddPress,
  addAccessibilityLabel,
}: Props) {
  const { styles, theme } = useStyles(getStyles);
  const { performSelectFeedback } = useHaptics();
  const listRef = useRef<LegendListRef>(null);
  const isFirstRenderRef = useRef(true);

  function handleAddPress() {
    performSelectFeedback();
    onAddPress();
  }

  useEffect(() => {
    // Skip on mount — the initially selected chip has no reason to scroll.
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const index = options.findIndex((option) => option.id === selectedId);

    if (index === -1) {
      return;
    }

    listRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  }, [selectedId, options]);

  const renderItem = useCallback(
    ({ item }: LegendListRenderItemProps<CategoryChipOption>) => (
      <Chip
        label={item.label}
        selected={item.id === selectedId}
        onPress={() => onSelect(item.id)}
      />
    ),
    [selectedId, onSelect],
  );

  return (
    <View style={styles.rowContainer}>
      <GlassBackground />

      <LegendList
        ref={listRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        fadingEdgeLength={styles.fadingEdgeLength}
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        data={options}
        // Without this, LegendList recycles each chip's rendered item and
        // skips re-rendering it when only `selectedId` changes (the `data`
        // array itself stays the same reference/content).
        extraData={selectedId}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={ItemSeparator}
        ListFooterComponentStyle={styles.footer}
        ListFooterComponent={
          <View style={styles.addButtonWrapper}>
            <IconButton
              size={9}
              accessibilityLabel={addAccessibilityLabel}
              onPress={handleAddPress}
              {...(Platform.OS === "android" && {
                hitSlop: ANDROID_HIT_SLOP,
                unstable_pressDelay: ANDROID_PRESS_DELAY,
              })}
            >
              <SymbolView
                name={{ ios: "plus", android: "add" }}
                tintColor={theme.colors.content.muted}
              />
            </IconButton>
          </View>
        }
      />
    </View>
  );
}
