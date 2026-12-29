import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@/components/ui/text";

import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";

export function NoResultsState() {
  const { t } = useTranslation("home", { keyPrefix: "list.no_results" });
  const { styles } = useStyles(getStyles);

  return (
    <View style={styles.content}>
      <Text style={styles.title}>{t("title")}</Text>
      <Text style={styles.description}>{t("description")}</Text>
    </View>
  );
}
