import {
  LegendList,
  type LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import { Stack } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, type NativeSyntheticEvent, Platform } from "react-native";
import type { SearchBarTextEventData } from "react-native-screens";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useStyles } from "@/hooks/use-styles";

import { VaultService } from "@/services/vault/credentials";

import type { CredentialMeta } from "@/store/credentials/slices/meta.slice";
import { useVaultStore } from "@/store/credentials/vault.store";

import type { CategoryChipOption } from "./components/category-chips";
import { CategoryChips } from "./components/category-chips";
import { CredentialItem } from "./components/credential-item";
import { EmptyState } from "./components/empty-state";
import { ItemSeparator } from "./components/item-separator";
import { NoResultsState } from "./components/no-results-state";
import { ToolbarActions } from "./components/toolbar-actions";

import { getStyles } from "./styles";

// Favorites and categories aren't modeled in the store yet. Until they are,
// this derives a deterministic mock from each credential's position so the
// search/filter UI has something real to filter.
type MockedCredentialMeta = CredentialMeta & {
  mockIsFavorite: boolean;
  mockCategoryId: string;
};

const ALL_FILTER_ID = "all";
const FAVORITES_FILTER_ID = "favorites";

function mockCredentialsMeta(
  credentialsMeta: CredentialMeta[],
): MockedCredentialMeta[] {
  return credentialsMeta.map((credential, index) => ({
    ...credential,
    mockIsFavorite: index % 3 === 0,
    mockCategoryId: index % 2 === 0 ? "work" : "personal",
  }));
}

export function HomeScreen() {
  const { t } = useTranslation("home", { keyPrefix: "meta" });
  const { t: tSearch } = useTranslation("home", { keyPrefix: "search" });
  const { t: tFilters } = useTranslation("home", { keyPrefix: "filters" });
  const safeInsets = useSafeAreaInsets();
  const { styles, theme } = useStyles((input) => getStyles(input, safeInsets));
  const credentialsMeta = useVaultStore((s) => s.credentialsMeta);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilterId, setSelectedFilterId] = useState(ALL_FILTER_ID);

  const mockedCredentialsMeta = useMemo(
    () => mockCredentialsMeta(credentialsMeta),
    [credentialsMeta],
  );

  const filterOptions = useMemo<CategoryChipOption[]>(
    () => [
      { id: ALL_FILTER_ID, label: tFilters("all.label") },
      { id: FAVORITES_FILTER_ID, label: tFilters("favorites.label") },
      { id: "work", label: tFilters("mock_categories.work") },
      { id: "personal", label: tFilters("mock_categories.personal") },
    ],
    [tFilters],
  );

  const filteredCredentialsMeta = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return mockedCredentialsMeta.filter((credential) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        credential.provider.toLowerCase().includes(normalizedQuery) ||
        credential.username.toLowerCase().includes(normalizedQuery);

      if (!matchesQuery) {
        return false;
      }

      if (selectedFilterId === ALL_FILTER_ID) {
        return true;
      }

      if (selectedFilterId === FAVORITES_FILTER_ID) {
        return credential.mockIsFavorite;
      }

      return credential.mockCategoryId === selectedFilterId;
    });
  }, [mockedCredentialsMeta, searchQuery, selectedFilterId]);

  const renderItem = ({
    item,
  }: LegendListRenderItemProps<MockedCredentialMeta>) => {
    return <CredentialItem credential={item} />;
  };

  const handleSearchChangeText = useCallback(
    (event: NativeSyntheticEvent<SearchBarTextEventData>) => {
      setSearchQuery(event.nativeEvent.text);
    },
    [],
  );

  const handleSearchCancel = useCallback(() => {
    setSearchQuery("");
  }, []);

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

  const hasCredentials = credentialsMeta.length > 0;

  return (
    <>
      <Stack.Screen.Title
        large
        largeStyle={{
          fontFamily: theme.fontFamily.bold,
          color: theme.colors.content.base.toString(),
        }}
        style={{
          fontFamily: Platform.select({
            android: theme.fontFamily.semiBold,
            ios: theme.fontFamily.bold,
          }),
          color: theme.colors.content.base.toString(),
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
        ListHeaderComponent={
          hasCredentials ? (
            <CategoryChips
              options={filterOptions}
              selectedId={selectedFilterId}
              onSelect={setSelectedFilterId}
              onAddPress={handleAddCategoryPress}
              addAccessibilityLabel={tFilters("add.label")}
            />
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
