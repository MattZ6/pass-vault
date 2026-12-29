export const fontFamily = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semiBold: "Geist_600SemiBold",
  bold: "Geist_700Bold",
} as const;

export type FontFamily = typeof fontFamily;
export type FontFamilyOptions = keyof FontFamily;
