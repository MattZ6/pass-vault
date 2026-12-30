import { AnimatedLegendList } from "@legendapp/list/animated";
import type {
  LegendListProps,
  LegendListRef,
  LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import {
  type ComponentType,
  type ElementRef,
  type RefAttributes,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Animated,
  Keyboard,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type TextInput,
  View,
} from "react-native";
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
  LegendListProps<MockedCredentialMeta> & RefAttributes<LegendListRef>
>;

// Once the finger lifts (or a fling settles) with the header only
// partway collapsed, it snaps fully open or fully closed instead of
// resting at whatever point the scroll happened to stop. Past this
// fraction of collapseDistance it snaps closed, otherwise open.
const SNAP_THRESHOLD_RATIO = 0.5;
// A drag release with more residual velocity than this (px/ms) is about
// to fling into its own momentum phase — let that play out and decide
// once it actually settles (onMomentumScrollEnd) instead of snapping
// mid-fling and fighting the native deceleration.
const SNAP_RELEASE_VELOCITY_EPSILON = 0.05;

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

  // The header is forced open only while the field is actually focused
  // (mid-typing), not just because a query is applied — once a result
  // is already filtered, the list is meant to scroll/collapse normally
  // like anywhere else. The list itself is frozen while focused so it
  // can never scroll content (even a single, otherwise-first result)
  // behind the pinned-open header.
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const isSearchActive = isSearchFocused;

  const handleSearchFocus = useCallback(() => {
    setIsSearchFocused(true);
  }, []);

  const handleSearchBlur = useCallback(() => {
    setIsSearchFocused(false);
  }, []);

  // Focus alone isn't enough to decide the field is still "in use" once
  // the keyboard is gone — e.g. the Android back button can dismiss the
  // keyboard while leaving the input focused, which would otherwise pin
  // the (empty) search open indefinitely. Blurring it here routes that
  // case through the same focus state (and the same animated close) as
  // pressing the keyboard's own search/return button.
  const searchInputRef = useRef<ElementRef<typeof TextInput>>(null);

  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidHide", () => {
      searchInputRef.current?.blur();
    });

    return () => subscription.remove();
  }, []);

  // Plain (non-Reanimated) Animated value fed directly by the scroll
  // offset, no React state involved — the header's translateY is derived
  // straight from it on every frame, so there's nothing to re-render.
  // Native driver so the transform updates on the UI thread in lockstep
  // with the scroll itself — the JS-driven version visibly lagged a few
  // pixels behind.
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

  // Rather than snap the header's style between a static 0 and the
  // scroll-driven `headerTranslateY` when `isSearchActive` flips — which
  // reads fine going into the active state (the header eases open with
  // the same timing it always had) but jumps instantly on the way out,
  // e.g. right after pressing the keyboard's search/return button blurs
  // the field — this value eases from 0 to 1 and back, native-driven,
  // and scales `headerTranslateY` down to 0 as it approaches 1.
  const searchActiveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(searchActiveAnim, {
      toValue: isSearchActive ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [isSearchActive, searchActiveAnim]);

  const resolvedHeaderTranslateY = Animated.multiply(
    headerTranslateY,
    Animated.subtract(1, searchActiveAnim),
  );

  const listRef = useRef<LegendListRef>(null);

  // Settles the header (and, since it's the same scroll position, the
  // list underneath it) fully open or fully closed whenever a release or
  // a fling comes to rest partway through the collapse zone — nothing to
  // do if it's already resting at or past either end, or if the search
  // is active (the header is held open by `isSearchActive` instead, so
  // there's nothing to settle).
  const snapHeaderToNearestEdge = useCallback(
    (offsetY: number) => {
      if (isSearchActive || offsetY <= 0 || offsetY >= collapseDistance) {
        return;
      }

      const target =
        offsetY > collapseDistance * SNAP_THRESHOLD_RATIO
          ? collapseDistance
          : 0;

      listRef.current
        ?.getNativeScrollRef()
        ?.scrollTo({ y: target, animated: true });
    },
    [collapseDistance, isSearchActive],
  );

  const handleScrollEndDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const releaseVelocityY = event.nativeEvent.velocity?.y ?? 0;

      // A fast enough release keeps scrolling under its own momentum —
      // let that play out and decide once it actually stops instead.
      if (Math.abs(releaseVelocityY) < SNAP_RELEASE_VELOCITY_EPSILON) {
        snapHeaderToNearestEdge(event.nativeEvent.contentOffset.y);
      }
    },
    [snapHeaderToNearestEdge],
  );

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      snapHeaderToNearestEdge(event.nativeEvent.contentOffset.y);
    },
    [snapHeaderToNearestEdge],
  );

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
        scrolled fully behind it. On release (or once a fling settles), it
        snaps fully open or closed instead of resting mid-collapse.
      */}
      {hasCredentials && (
        <Animated.View
          style={[
            styles.fixedHeader,
            { transform: [{ translateY: resolvedHeaderTranslateY }] },
          ]}
        >
          <View style={styles.searchInputWrapper}>
            <SearchInput
              ref={searchInputRef}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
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
        </Animated.View>
      )}

      <CredentialsAnimatedList
        ref={listRef}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustsScrollIndicatorInsets
        keyboardShouldPersistTaps="handled"
        scrollEnabled={!isSearchFocused}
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
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        ListEmptyComponent={
          hasCredentials ? <NoResultsState /> : <EmptyState />
        }
        recycleItems
      />
    </>
  );
}
