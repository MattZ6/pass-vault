import { Platform, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

import { useHaptics } from "@/hooks/use-haptics";
import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";

// Android only: the chips row scrolls, and without this the ripple fires on
// the first touch of a flick instead of waiting to see if it's actually a
// tap. Easy to tune — drop toward 100ms if 200ms starts to feel slow.
const ANDROID_PRESS_DELAY = 200;

// Android only: half of the row's chip gap (theme.spacing[2]) on each side,
// so neighboring chips' hit areas meet without overlapping.
const ANDROID_HIT_SLOP = { top: 8, bottom: 8, left: 4, right: 4 };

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
        {...(Platform.OS === "android" && {
          hitSlop: ANDROID_HIT_SLOP,
          unstable_pressDelay: ANDROID_PRESS_DELAY,
        })}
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
