import { SymbolView } from "expo-symbols";
import { ScrollView, View } from "react-native";

import { IconButton } from "@/components/ui/icon-button";

import { useHaptics } from "@/hooks/use-haptics";
import { useStyles } from "@/hooks/use-styles";

import { Chip } from "./components/chip";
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

export function CategoryChips({
  options,
  selectedId,
  onSelect,
  onAddPress,
  addAccessibilityLabel,
}: Props) {
  const { styles, theme } = useStyles(getStyles);
  const { performSelectFeedback } = useHaptics();

  function handleAddPress() {
    performSelectFeedback();
    onAddPress();
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scrollView}
      contentContainerStyle={styles.container}
    >
      {options.map((option) => (
        <Chip
          key={option.id}
          label={option.label}
          selected={option.id === selectedId}
          onPress={() => onSelect(option.id)}
        />
      ))}

      <View style={styles.addButtonWrapper}>
        <IconButton
          size={9}
          accessibilityLabel={addAccessibilityLabel}
          onPress={handleAddPress}
        >
          <SymbolView
            name={{ ios: "plus", android: "add" }}
            tintColor={theme.colors.content.muted}
          />
        </IconButton>
      </View>
    </ScrollView>
  );
}
