import { AnimatedLegendList } from "@legendapp/list/animated";
import type {
  LegendListProps,
  LegendListRef,
  LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import {
  type ComponentType,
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
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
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

  // Plain (non-Reanimated) Animated value fed directly by the scroll
  // offset, no React state involved. Native driver so updates happen on
  // the UI thread in lockstep with the scroll itself — the JS-driven
  // version visibly lagged a few pixels behind.
  const scrollY = useRef(new Animated.Value(0)).current;

  const handleScroll = useRef(
    Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
      useNativeDriver: true,
    }),
  ).current;

  // `diffClamp` tracks the *delta* of scrollY, clamped to [0,
  // collapseDistance], instead of its absolute position — so scrolling
  // down by a bit hides the header and scrolling back up by a bit reveals
  // it again by the same amount, no matter how far into the list you
  // are, rather than only reacting near the very top. Still a native
  // driver-compatible node, so this stays off the JS thread too.
  const headerCollapse = useRef(
    Animated.diffClamp(scrollY, 0, collapseDistance),
  ).current;

  const headerTranslateY = headerCollapse.interpolate({
    inputRange: [0, collapseDistance],
    outputRange: [0, -collapseDistance],
    extrapolate: "clamp",
  });

  // `diffClamp`'s own running value isn't otherwise readable — mirrored
  // into a ref (via a listener, since it's fed by a native-driven value)
  // purely so the release snap below knows which edge is closer.
  const headerCollapseRef = useRef(0);

  useEffect(() => {
    const id = headerCollapse.addListener(({ value }) => {
      headerCollapseRef.current = value;
    });

    return () => headerCollapse.removeListener(id);
  }, [headerCollapse]);

  const listRef = useRef<LegendListRef>(null);

  // Settles the header fully open or fully closed whenever a release or a
  // fling comes to rest partway through the collapse zone, instead of
  // resting wherever the finger happened to let go. Since the header's
  // position is just scrollY's delta, not an absolute offset, "settling"
  // it means scrolling the list by the remaining delta to the target edge
  // — which also visibly moves the list underneath, in the same gesture.
  const snapHeaderToNearestEdge = useCallback(
    (currentOffsetY: number) => {
      const currentCollapse = headerCollapseRef.current;

      if (currentCollapse <= 0 || currentCollapse >= collapseDistance) {
        return;
      }

      const target =
        currentCollapse > collapseDistance * SNAP_THRESHOLD_RATIO
          ? collapseDistance
          : 0;

      listRef.current?.getNativeScrollRef()?.scrollTo({
        y: currentOffsetY + (target - currentCollapse),
        animated: true,
      });
    },
    [collapseDistance],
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
        that same height as top padding, and the header's translateY tracks
        the scroll delta (not its absolute position), clamped to
        collapseDistance — scrolling down by that much hides it and the
        chips row ends up pinned flush at the top, scrolling back up by
        that much reveals it again, regardless of how far into the list
        you are. On release (or once a fling settles), it snaps fully open
        or closed instead of resting mid-collapse.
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
        </Animated.View>
      )}

      <CredentialsAnimatedList
        ref={listRef}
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
