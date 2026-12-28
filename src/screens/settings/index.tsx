import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useStyles } from "@/hooks/use-styles";

import { AboutSection } from "./components/about-section";
import { DiagnosticsSection } from "./components/diagnostics-section";
import { PreferencesSection } from "./components/preferences-section";
import { PrivacySection } from "./components/privacy-section";
import { ScreenHeader } from "./components/screen-header";
import { SecuritySection } from "./components/security-section";
import { StorageSection } from "./components/storage-section";

import { getStyles } from "./styles";

export function SettingsScreen() {
  const safeInsets = useSafeAreaInsets();
  const { styles } = useStyles((input) => getStyles(input, safeInsets));

  return (
    <>
      <ScreenHeader />

      <ScrollView
        nestedScrollEnabled
        contentInsetAdjustmentBehavior="automatic"
        style={styles.container}
        contentContainerStyle={styles.scrollContainer}
        fadingEdgeLength={styles.fadingEdgeLength}
      >
        <PreferencesSection />
        <SecuritySection />
        <AboutSection />
        <PrivacySection />
        <StorageSection />
        <DiagnosticsSection />
      </ScrollView>
    </>
  );
}
