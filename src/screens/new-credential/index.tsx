import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { useStyles } from "@/hooks/use-styles";

import { CreateCredentialForm } from "./components/form";
import { ScreenHeader } from "./components/screen-header";

import { getStyles } from "./styles";

export function NewCredentialScreen() {
  const { styles, theme } = useStyles(getStyles);

  return (
    <>
      <ScreenHeader />

      <KeyboardAwareScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
        contentInsetAdjustmentBehavior="automatic"
        bottomOffset={theme.size["24"]}
        style={styles.list}
        contentContainerStyle={styles.scrollContainer}
      >
        <CreateCredentialForm />
      </KeyboardAwareScrollView>
    </>
  );
}
