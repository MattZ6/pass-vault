export type CategoryChipOption = {
  id: string;
  label: string;
};

export type CategoryChipsProps = {
  options: CategoryChipOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAddPress: () => void;
  addAccessibilityLabel: string;
};
