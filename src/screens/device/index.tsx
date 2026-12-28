import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useStyles } from "@/hooks/use-styles";
import { DeviceSection } from "./components/device-section";
import { OSSection } from "./components/os-section";
import { ScreenHeader } from "./components/screen-header";

import { getStyles } from "./styles";

export function DeviceScreen() {
  const safeInsets = useSafeAreaInsets();
  const { styles } = useStyles((input) => getStyles(input, safeInsets));

  return (
    <>
      <ScreenHeader />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={styles.container}
        contentContainerStyle={styles.scrollContainer}
        fadingEdgeLength={styles.fadingEdgeLength}
      >
        <DeviceSection />
        <OSSection />
      </ScrollView>
    </>
  );
}
