import { AnimatedLegendList } from "@legendapp/list/animated";
import type {
  LegendListProps,
  LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import {
  type ComponentType,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Alert, Animated, type LayoutChangeEvent, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/use-theme";

import { VaultService } from "@/services/vault/credentials";

import { CategoryChips } from "./components/category-chips";
import { CredentialItem } from "./components/credential-item";
import { EmptyState } from "./components/empty-state";
import { ItemSeparator } from "./components/item-separator";
import { NoResultsState } from "./components/no-results-state";
import { SearchInput } from "./components/search-input";
import { ToolbarActions } from "./components/toolbar-actions";

import type { MockedCredentialMeta } from "./hooks/use-credentials-filter";
import { useCredentialsFilter } from "./hooks/use-credentials-filter";

import { getStyles } from "./styles";

// `AnimatedLegendList` is `Animated.createAnimatedComponent(LegendList)`,
// which loses `LegendList`'s own generic typing over its function-component
// type — cast it back to the real props shape for this list's item type.
const CredentialsAnimatedList = AnimatedLegendList as unknown as ComponentType<
  LegendListProps<MockedCredentialMeta>
>;

// No gradient library in this project, so the fading-edge strip below the
// header is approximated with a handful of stacked, equally thin layers of
// the same background color, quadratically easing from solid to fully
// transparent — close enough to a smooth gradient at this size.
const FADE_LAYER_COUNT = 6;
const FADE_LAYER_OPACITIES = Array.from(
  { length: FADE_LAYER_COUNT },
  (_, index) => (1 - index / (FADE_LAYER_COUNT - 1)) ** 2,
);

export function HomeScreen() {
  const { t } = useTranslation("home", { keyPrefix: "meta" });
  const { t: tSearch } = useTranslation("home", { keyPrefix: "search" });
  const { t: tFilters } = useTranslation("home", { keyPrefix: "filters" });
  const safeInsets = useSafeAreaInsets();
  const { theme } = useTheme();

  // Both rows get an explicit, fixed height (not padding-derived) so the
  // collapsing math below is exact: everything above the chips row —
  // the header's own top inset, the search row and the gap after it —
  // is exactly how far the header container needs to translate up for
  // the chips row to land flush at the top of the screen.
  const headerTopInset = theme.spacing[2];
  const searchRowHeight = theme.size[11];
  const headerGap = theme.spacing[3];
  const chipsRowHeight = theme.size[9] + theme.spacing[3] * 2;
  const collapseDistance = headerTopInset + searchRowHeight + headerGap;
  const fixedHeaderHeight = collapseDistance + chipsRowHeight;

  const styles = getStyles(theme, safeInsets, {
    searchRowHeight,
    headerGap,
    fixedHeaderHeight,
  });

  // The header can only fully collapse if the list has at least
  // `collapseDistance` worth of scrollable range beyond its own viewport —
  // with few/short credentials that range might not exist at all, so the
  // list's measured height (its viewport, not its content) plus that
  // distance is enforced as a `minHeight` on the content below.
  const [listViewportHeight, setListViewportHeight] = useState(0);

  const handleListLayout = useCallback((event: LayoutChangeEvent) => {
    setListViewportHeight(event.nativeEvent.layout.height);
  }, []);

  const {
    hasCredentials,
    searchQuery,
    setSearchQuery,
    selectedFilterId,
    setSelectedFilterId,
    filterOptions,
    filteredCredentialsMeta,
  } = useCredentialsFilter();

  // Plain (non-Reanimated) Animated value fed directly by the scroll
  // offset, no React state involved — the header's translateY is derived
  // straight from it on every frame, so there's nothing to re-render and
  // nothing to toggle yet (the "let go and it sticks/snaps back" behavior
  // is a separate follow-up, not built here). Native driver so the
  // transform updates on the UI thread in lockstep with the scroll
  // itself — the JS-driven version visibly lagged a few pixels behind.
  const scrollY = useRef(new Animated.Value(0)).current;

  const handleScroll = useRef(
    Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
      useNativeDriver: true,
    }),
  ).current;

  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, collapseDistance],
    outputRange: [0, -collapseDistance],
    extrapolate: "clamp",
  });

  const renderItem = ({
    item,
  }: LegendListRenderItemProps<MockedCredentialMeta>) => {
    return <CredentialItem credential={item} />;
  };

  const handleAddCategoryPress = useCallback(() => {
    // No screen exists for creating a category yet, so this is a no-op for
    // now — only the haptic feedback in CategoryChips runs on press.
  }, []);

  useEffect(() => {
    VaultService.loadCredentialsIntoStore().catch((error) => {
      // TODO: replace this with real error handling once we know what,
      // if anything, can actually fail here — this is temporarily loud on
      // purpose so a failure is visible without a debugger attached.
      console.error(error);
      Alert.alert(
        "loadCredentialsIntoStore failed",
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error),
      );
    });
  }, []);

  return (
    <>
      <Stack.Screen.Title
        style={{
          fontFamily: theme.fontFamily.semiBold,
          color: theme.colors.content.base.toString(),
        }}
      >
        {t("title")}
      </Stack.Screen.Title>

      <ToolbarActions />

      {/*
        No native collapsing search bar on Android (react-native-screens
        falls back to a Material icon-that-expands pattern here, which
        didn't read well in this app). Both rows get a fixed height and sit
        in an absolutely positioned header above the list; the list reserves
        that same height as top padding, and the header's translateY is
        driven 1:1 by the scroll offset (clamped to collapseDistance) so the
        chips row ends up pinned flush at the top once the search row has
        scrolled fully behind it.
      */}
      {hasCredentials && (
        <Animated.View
          style={[
            styles.fixedHeader,
            { transform: [{ translateY: headerTranslateY }] },
          ]}
        >
          <View style={styles.searchInputWrapper}>
            <SearchInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={tSearch("placeholder")}
              clearAccessibilityLabel={tSearch("clear.label")}
            />
          </View>

          <CategoryChips
            options={filterOptions}
            selectedId={selectedFilterId}
            onSelect={setSelectedFilterId}
            onAddPress={handleAddCategoryPress}
            addAccessibilityLabel={tFilters("add.label")}
          />

          <View style={styles.fadeContainer}>
            {FADE_LAYER_OPACITIES.map((opacity, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static, never reorders
              <View key={index} style={[styles.fadeLayer, { opacity }]} />
            ))}
          </View>
        </Animated.View>
      )}

      <CredentialsAnimatedList
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustsScrollIndicatorInsets
        fadingEdgeLength={{
          start: 8,
          end: 32,
        }}
        style={styles.container}
        onLayout={handleListLayout}
        contentContainerStyle={
          hasCredentials
            ? [
                styles.scrollContainerWithHeader,
                listViewportHeight > 0 && {
                  minHeight: listViewportHeight + collapseDistance,
                },
              ]
            : styles.scrollContainer
        }
        data={filteredCredentialsMeta}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={ItemSeparator}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        ListEmptyComponent={
          hasCredentials ? <NoResultsState /> : <EmptyState />
        }
        recycleItems
      />
    </>
  );
}
