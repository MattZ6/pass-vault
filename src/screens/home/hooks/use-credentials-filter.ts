import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { CredentialMeta } from "@/store/credentials/slices/meta.slice";
import { useVaultStore } from "@/store/credentials/vault.store";

import type { CategoryChipOption } from "../components/category-chips";

// Favorites and categories aren't modeled in the store yet. Until they are,
// this derives a deterministic mock from each credential's position so the
// search/filter UI has something real to filter.
export type MockedCredentialMeta = CredentialMeta & {
  mockIsFavorite: boolean;
  mockCategoryId: string;
};

export const ALL_FILTER_ID = "all";
export const FAVORITES_FILTER_ID = "favorites";

function mockCredentialsMeta(
  credentialsMeta: CredentialMeta[],
): MockedCredentialMeta[] {
  return credentialsMeta.map((credential, index) => ({
    ...credential,
    mockIsFavorite: index % 3 === 0,
    mockCategoryId: index % 2 === 0 ? "work" : "personal",
  }));
}

export function useCredentialsFilter() {
  const { t: tFilters } = useTranslation("home", { keyPrefix: "filters" });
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

  return {
    hasCredentials: credentialsMeta.length > 0,
    searchQuery,
    setSearchQuery,
    selectedFilterId,
    setSelectedFilterId,
    filterOptions,
    filteredCredentialsMeta,
  };
}
