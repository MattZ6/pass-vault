import { AnimatedLegendList } from "@legendapp/list/reanimated";
import type { LegendListRenderItemProps } from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  View,
} from "react-native";
import { LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SearchBarTextEventData } from "react-native-screens";

import { useStyles } from "@/hooks/use-styles";

import { VaultService } from "@/services/vault/credentials";

import { CategoryChips } from "./components/category-chips";
import { CredentialItem } from "./components/credential-item";
import { EmptyState } from "./components/empty-state";
import { ItemSeparator } from "./components/item-separator";
import { NoResultsState } from "./components/no-results-state";
import { ToolbarActions } from "./components/toolbar-actions";
import type { MockedCredentialMeta } from "./hooks/use-credentials-filter";
import { useCredentialsFilter } from "./hooks/use-credentials-filter";

import { getStyles } from "./styles";

const ITEM_LAYOUT_ANIMATION_DURATION_IN_MS = 180;

export function HomeScreen() {
  const { t } = useTranslation("home", { keyPrefix: "meta" });
  const { t: tSearch } = useTranslation("home", { keyPrefix: "search" });
  const { t: tFilters } = useTranslation("home", { keyPrefix: "filters" });
  const safeInsets = useSafeAreaInsets();
  const { styles, theme } = useStyles((input) => getStyles(input, safeInsets));

  const {
    hasCredentials,
    setSearchQuery,
    selectedFilterId,
    setSelectedFilterId,
    filterOptions,
    filteredCredentialsMeta,
  } = useCredentialsFilter();

  // The chips row lives in the list's own header so the large title's
  // expand/collapse math (contentInsetAdjustmentBehavior="automatic")
  // keeps accounting for it correctly. Once it scrolls past the top we
  // swap in this fixed overlay copy so it reads as a sticky row.
  const [chipsHeight, setChipsHeight] = useState(0);
  const [isChipsStuck, setIsChipsStuck] = useState(false);
  const isChipsStuckRef = useRef(false);

  const renderItem = ({
    item,
  }: LegendListRenderItemProps<MockedCredentialMeta>) => {
    return <CredentialItem key={item.id} credential={item} />;
  };

  const handleSearchChangeText = useCallback(
    (event: NativeSyntheticEvent<SearchBarTextEventData>) => {
      setSearchQuery(event.nativeEvent.text);
    },
    [setSearchQuery],
  );

  const handleSearchCancel = useCallback(() => {
    setSearchQuery("");
  }, [setSearchQuery]);

  const handleAddCategoryPress = useCallback(() => {
    // No screen exists for creating a category yet, so this is a no-op for
    // now — only the haptic feedback in CategoryChips runs on press.
  }, []);

  const handleChipsLayout = useCallback((event: LayoutChangeEvent) => {
    setChipsHeight(event.nativeEvent.layout.height);
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (chipsHeight === 0) {
        return;
      }

      const shouldStick = event.nativeEvent.contentOffset.y >= chipsHeight;

      if (shouldStick !== isChipsStuckRef.current) {
        isChipsStuckRef.current = shouldStick;
        setIsChipsStuck(shouldStick);
      }
    },
    [chipsHeight],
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
        large
        largeStyle={{
          fontFamily: theme.fontFamily.semiBold,
          color: theme.colors.content.base,
        }}
        style={{
          fontFamily: theme.fontFamily.semiBold,
          color: theme.colors.content.base,
        }}
      >
        {t("title")}
      </Stack.Screen.Title>

      <ToolbarActions />

      {hasCredentials && (
        <Stack.SearchBar
          placement="stacked"
          placeholder={tSearch("placeholder")}
          textColor={theme.colors.content.base.toString()}
          tintColor={theme.colors.accent.default.toString()}
          onChangeText={handleSearchChangeText}
          onCancelButtonPress={handleSearchCancel}
          onClose={handleSearchCancel}
        />
      )}

      {hasCredentials && isChipsStuck && (
        <View style={styles.stickyChipsOverlay}>
          <CategoryChips
            options={filterOptions}
            selectedId={selectedFilterId}
            onSelect={setSelectedFilterId}
            onAddPress={handleAddCategoryPress}
            addAccessibilityLabel={tFilters("add.label")}
          />
        </View>
      )}

      <AnimatedLegendList<MockedCredentialMeta>
        itemLayoutAnimation={LinearTransition.duration(
          ITEM_LAYOUT_ANIMATION_DURATION_IN_MS,
        )}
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
        ListHeaderComponent={
          hasCredentials ? (
            <View onLayout={handleChipsLayout}>
              <CategoryChips
                options={filterOptions}
                selectedId={selectedFilterId}
                onSelect={setSelectedFilterId}
                onAddPress={handleAddCategoryPress}
                addAccessibilityLabel={tFilters("add.label")}
              />
            </View>
          ) : null
        }
        ListEmptyComponent={
          hasCredentials ? <NoResultsState /> : <EmptyState />
        }
        recycleItems
      />
    </>
  );
}
