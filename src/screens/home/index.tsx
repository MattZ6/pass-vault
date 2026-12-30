import { AnimatedLegendList } from "@legendapp/list/reanimated";
import type {
  LegendListRef,
  LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import {
  type ElementRef,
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
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearTransition } from "react-native-reanimated";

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

const SNAP_THRESHOLD_RATIO = 0.5;
const SNAP_RELEASE_VELOCITY_EPSILON = 0.05;
const ITEM_LAYOUT_ANIMATION_DURATION_IN_MS = 180;

export function HomeScreen() {
  const { t } = useTranslation("home", { keyPrefix: "meta" });
  const { t: tSearch } = useTranslation("home", { keyPrefix: "search" });
  const { t: tFilters } = useTranslation("home", { keyPrefix: "filters" });
  const safeInsets = useSafeAreaInsets();
  const { theme } = useTheme();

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

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const isSearchActive = isSearchFocused;

  const handleSearchFocus = useCallback(() => {
    setIsSearchFocused(true);
  }, []);

  const handleSearchBlur = useCallback(() => {
    setIsSearchFocused(false);
  }, []);

  const searchInputRef = useRef<ElementRef<typeof TextInput>>(null);

  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidHide", () => {
      searchInputRef.current?.blur();
    });

    return () => subscription.remove();
  }, []);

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
    return <CredentialItem key={item.id} credential={item} />;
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

      <KeyboardAvoidingView
        style={styles.container}
        behavior="padding"
        automaticOffset
      >
        {/*
          No native collapsing search bar on Android (react-native-screens
          falls back to a Material icon-that-expands pattern here, which
          didn't read well in this app). A fixed-height header — search +
          chips — sits above the list and animates with the scroll instead.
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

        <AnimatedLegendList<MockedCredentialMeta>
          ref={listRef}
          itemLayoutAnimation={LinearTransition.duration(
            ITEM_LAYOUT_ANIMATION_DURATION_IN_MS,
          )}
          contentInsetAdjustmentBehavior="automatic"
          automaticallyAdjustsScrollIndicatorInsets
          keyboardShouldPersistTaps="handled"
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
      </KeyboardAvoidingView>
    </>
  );
}
