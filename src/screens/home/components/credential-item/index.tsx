import { Link } from "expo-router";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";

import { useStyles } from "@/hooks/use-styles";
import { useTheme } from "@/hooks/use-theme";

import type { MockedCredentialMeta } from "../../hooks/use-credentials-filter";

import { getStyles } from "./styles";

const ANIMATION_DURATION_IN_MS = 180;

type Props = {
  credential: MockedCredentialMeta;
};

export function CredentialItem({ credential }: Props) {
  const { resolvedThemeOption } = useTheme();
  const { styles, theme } = useStyles(
    (input) => getStyles(input, resolvedThemeOption),
    { cacheKey: "credential-item" },
  );

  return (
    <Animated.View
      entering={FadeIn.duration(ANIMATION_DURATION_IN_MS)}
      exiting={FadeOut.duration(ANIMATION_DURATION_IN_MS)}
    >
      <Link href={`/credentials/${credential.id}`} asChild>
        <Button unstable_pressDelay={100}>
          <Section.Item.Root style={styles.button}>
            <Section.Item.Leading style={styles.iconContainer}>
              <Text weight="medium" typography="subtitle" style={styles.initials}>
                {credential.provider[0].toUpperCase()}
              </Text>
            </Section.Item.Leading>

            <Section.Item.Content>
              <Section.Item.Content.Title weight="semiBold" style={styles.title}>
                {credential.provider}
              </Section.Item.Content.Title>
              <Section.Item.Content.Description style={styles.description}>
                {credential.username}
              </Section.Item.Content.Description>
            </Section.Item.Content>

            <Section.Item.Trailing>
              {credential.mockIsFavorite && (
                <Section.Item.Trailing.Icon
                  size={16}
                  name={{ ios: "heart.fill", android: "favorite" }}
                  tintColor={theme.colors.accent.default}
                />
              )}
            </Section.Item.Trailing>
          </Section.Item.Root>
        </Button>
      </Link>
    </Animated.View>
  );
}
