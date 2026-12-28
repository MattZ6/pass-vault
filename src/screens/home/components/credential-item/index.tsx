import { Link } from "expo-router";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";

import { useHaptics } from "@/hooks/use-haptics";
import { useStyles } from "@/hooks/use-styles";
import { useTheme } from "@/hooks/use-theme";

import type { CredentialMeta } from "@/store/credentials/slices/meta.slice";

import { getStyles } from "./styles";

type Props = {
  credential: CredentialMeta;
};

export function CredentialItem({ credential }: Props) {
  const { performTapFeedback } = useHaptics();
  const { resolvedThemeOption } = useTheme();
  const { styles } = useStyles(
    (input) => getStyles(input, resolvedThemeOption),
    { cacheKey: "credential-item" },
  );

  return (
    <View style={styles.wrapper}>
      <Link href={`/credentials/${credential.id}`} asChild>
        <Button onPress={performTapFeedback}>
          <Section.Item.Root style={styles.button}>
            <Section.Item.Leading style={styles.iconContainer}>
              <Text
                weight="semiBold"
                typography="title"
                style={styles.initials}
              >
                {credential.provider[0].toUpperCase()}
              </Text>
            </Section.Item.Leading>

            <Section.Item.Content>
              <Section.Item.Content.Title
                weight="semiBold"
                style={styles.title}
              >
                {credential.provider}
              </Section.Item.Content.Title>
              <Section.Item.Content.Description style={styles.description}>
                {credential.username}
              </Section.Item.Content.Description>
            </Section.Item.Content>

            <Section.Item.Trailing>
              <Section.Item.Trailing.Icon />
            </Section.Item.Trailing>
          </Section.Item.Root>
        </Button>
      </Link>
    </View>
  );
}
