import {
  LegendList,
  type LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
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

import { useStyles } from "@/hooks/use-styles";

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

// A scroll shorter than this, in either direction, doesn't toggle the
// search row — only once the accumulated scroll since the last direction
// change crosses it does the row hide (scrolling down) or come back
// (scrolling up). Not a final decision from the user, kept easy to tune.
const SCROLL_DIRECTION_THRESHOLD = 24;
const SEARCH_COLLAPSE_DURATION = 220;

export function HomeScreen() {
  const { t } = useTranslation("home", { keyPrefix: "meta" });
  const { t: tSearch } = useTranslation("home", { keyPrefix: "search" });
  const { t: tFilters } = useTranslation("home", { keyPrefix: "filters" });
  const safeInsets = useSafeAreaInsets();
  const { styles, theme } = useStyles((input) => getStyles(input, safeInsets));

  const {
    hasCredentials,
    searchQuery,
    setSearchQuery,
    selectedFilterId,
    setSelectedFilterId,
    filterOptions,
    filteredCredentialsMeta,
  } = useCredentialsFilter();

  // The search row sits in a fixed header above the list (see below), so
  // hiding/showing it on scroll is just an animated height/opacity toggle
  // here — the chips row next to it is never touched and stays visible.
  const [searchHeight, setSearchHeight] = useState(0);
  const [isSearchHidden, setIsSearchHidden] = useState(false);

  const isSearchHiddenRef = useRef(false);
  const searchQueryRef = useRef(searchQuery);
  const lastScrollYRef = useRef(0);
  const scrollAccumRef = useRef(0);

  const searchCollapseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    searchQueryRef.current = searchQuery;

    if (searchQuery.length > 0 && isSearchHiddenRef.current) {
      isSearchHiddenRef.current = false;
      setIsSearchHidden(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    Animated.timing(searchCollapseAnim, {
      toValue: isSearchHidden ? 1 : 0,
      duration: SEARCH_COLLAPSE_DURATION,
      useNativeDriver: false,
    }).start();
  }, [isSearchHidden, searchCollapseAnim]);

  const renderItem = ({
    item,
  }: LegendListRenderItemProps<MockedCredentialMeta>) => {
    return <CredentialItem credential={item} />;
  };

  const handleAddCategoryPress = useCallback(() => {
    // No screen exists for creating a category yet, so this is a no-op for
    // now — only the haptic feedback in CategoryChips runs on press.
  }, []);

  const handleSearchLayout = useCallback((event: LayoutChangeEvent) => {
    setSearchHeight(event.nativeEvent.layout.height);
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y;
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      // Near the top, always show the search row regardless of direction.
      if (y <= SCROLL_DIRECTION_THRESHOLD) {
        scrollAccumRef.current = 0;

        if (isSearchHiddenRef.current) {
          isSearchHiddenRef.current = false;
          setIsSearchHidden(false);
        }

        return;
      }

      if (delta === 0) {
        return;
      }

      const continuesDirection =
        (delta > 0 && scrollAccumRef.current > 0) ||
        (delta < 0 && scrollAccumRef.current < 0);

      scrollAccumRef.current = continuesDirection
        ? scrollAccumRef.current + delta
        : delta;

      if (
        !isSearchHiddenRef.current &&
        searchQueryRef.current.length === 0 &&
        scrollAccumRef.current > SCROLL_DIRECTION_THRESHOLD
      ) {
        isSearchHiddenRef.current = true;
        setIsSearchHidden(true);
        scrollAccumRef.current = 0;
      } else if (
        isSearchHiddenRef.current &&
        scrollAccumRef.current < -SCROLL_DIRECTION_THRESHOLD
      ) {
        isSearchHiddenRef.current = false;
        setIsSearchHidden(false);
        scrollAccumRef.current = 0;
      }
    },
    [],
  );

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
        didn't read well in this app). A fixed row — search + chips — sits
        above the list instead, so only the list itself scrolls.
      */}
      {hasCredentials && (
        <View style={styles.fixedHeader}>
          <Animated.View
            onLayout={handleSearchLayout}
            style={[
              styles.searchInputWrapper,
              searchHeight > 0 && {
                height: searchCollapseAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [searchHeight, 0],
                }),
                marginBottom: searchCollapseAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [theme.spacing[3], 0],
                }),
                opacity: searchCollapseAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0],
                }),
              },
            ]}
          >
            <SearchInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={tSearch("placeholder")}
              clearAccessibilityLabel={tSearch("clear.label")}
            />
          </Animated.View>

          <CategoryChips
            options={filterOptions}
            selectedId={selectedFilterId}
            onSelect={setSelectedFilterId}
            onAddPress={handleAddCategoryPress}
            addAccessibilityLabel={tFilters("add.label")}
          />
        </View>
      )}

      <LegendList
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustsScrollIndicatorInsets
        fadingEdgeLength={{
          start: 8,
          end: 32,
        }}
        style={styles.container}
        contentContainerStyle={styles.scrollContainer}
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
