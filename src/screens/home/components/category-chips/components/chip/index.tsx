import { useEffect } from "react";
import { Platform, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

import { useHaptics } from "@/hooks/use-haptics";
import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";

const AnimatedText = Animated.createAnimatedComponent(Text);

// Android only: the chips row scrolls, and without this the ripple fires on
// the first touch of a flick instead of waiting to see if it's actually a
// tap. Easy to tune — drop toward 100ms if 200ms starts to feel slow.
const ANDROID_PRESS_DELAY = 200;

// Android only: half of the row's chip gap (theme.spacing[2]) on each side,
// so neighboring chips' hit areas meet without overlapping.
const ANDROID_HIT_SLOP = { top: 8, bottom: 8, left: 4, right: 4 };

const SELECTION_ANIMATION_DURATION = 180;

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onPress }: Props) {
  const { performSelectFeedback } = useHaptics();
  const { styles, theme, resolvedThemeOption } = useStyles(getStyles);

  const selectedProgress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    selectedProgress.value = withTiming(selected ? 1 : 0, {
      duration: SELECTION_ANIMATION_DURATION,
    });
  }, [selected, selectedProgress]);

  const animatedContentStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      selectedProgress.value,
      [0, 1],
      [
        theme.colors.surface.element.toString(),
        theme.colors.accent.element.toString(),
      ],
    ),
  }));

  const animatedLabelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      selectedProgress.value,
      [0, 1],
      [
        theme.colors.content.muted.toString(),
        resolvedThemeOption === "light"
          ? theme.colors.accent.default.toString()
          : theme.colors.accent.content.toString(),
      ],
    ),
  }));

  function handlePress() {
    if (selected) {
      return;
    }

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
        <Animated.View style={[styles.content, animatedContentStyle]}>
          <AnimatedText
            weight="medium"
            typography="bodySmall"
            style={animatedLabelStyle}
          >
            {label}
          </AnimatedText>
        </Animated.View>
      </Button>
    </View>
  );
}
