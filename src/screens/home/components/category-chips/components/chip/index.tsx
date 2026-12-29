import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

import { useHaptics } from "@/hooks/use-haptics";
import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onPress }: Props) {
  const { performSelectFeedback } = useHaptics();
  const { styles } = useStyles((theme) => getStyles(theme, { selected }));

  function handlePress() {
    performSelectFeedback();
    onPress();
  }

  return (
    <View style={styles.wrapper}>
      <Button
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={handlePress}
      >
        <View style={styles.content}>
          <Text weight="medium" typography="bodySmall" style={styles.label}>
            {label}
          </Text>
        </View>
      </Button>
    </View>
  );
}
