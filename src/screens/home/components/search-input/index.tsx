import { SymbolView } from "expo-symbols";
import { type ElementRef, forwardRef } from "react";
import { TextInput, View } from "react-native";

import { IconButton } from "@/components/ui/icon-button";

import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  clearAccessibilityLabel: string;
  onFocus?: () => void;
  onBlur?: () => void;
};

export const SearchInput = forwardRef<ElementRef<typeof TextInput>, Props>(
  function SearchInput(
    { value, onChangeText, placeholder, clearAccessibilityLabel, onFocus, onBlur },
    ref,
  ) {
    const { styles, theme } = useStyles(getStyles);

    function handleClearPress() {
      onChangeText("");
    }

    return (
      <View style={styles.container}>
        <SymbolView
          name={{ android: "search" }}
          tintColor={theme.colors.content.muted}
          size={18}
        />

        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.content.muted}
          selectionColor={theme.colors.accent.default}
          cursorColor={theme.colors.accent.default}
          returnKeyType="search"
          style={styles.input}
        />

        {value.length > 0 && (
          <IconButton
            size={8}
            accessibilityLabel={clearAccessibilityLabel}
            onPress={handleClearPress}
          >
            <SymbolView
              name={{ android: "cancel" }}
              tintColor={theme.colors.content.muted}
              size={16}
            />
          </IconButton>
        )}
      </View>
    );
  },
);
