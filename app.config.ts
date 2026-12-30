import type { ConfigContext, ExpoConfig } from "expo/config";
import { z } from "zod";
import { name, version } from "./package.json";

const variantSchema = z.enum(["development", "preview", "production"]);

const buildVariant = variantSchema.parse(
  process.env.EXPO_PUBLIC_APP_VARIANT ?? "development",
);

const appName = "Pass Vault";
const packageName = "dev.zanin.passvault";

const variantConfig = {
  development: {
    name: `${appName} (Dev Client)`,
    package: `${packageName}.dev`,
    primaryColor: "#1b56e0",
    splash: {
      imagePath: "./assets/variants/dev/splash.png",
      backgroundColor: "#1b56e0",
    },
    icon: {
      android: {
        foregroundImagePath:
          "./assets/variants/dev/android-adaptive-icon-foreground.png",
        backgroundImagePath:
          "./assets/variants/dev/android-adaptive-icon-background.png",
        monochromeImagePath: "./assets/variants/android-monochrome-icon.png",
        backgroundColor: "#1b56e0",
      },
      ios: {
        imagePath: "./assets/variants/dev/ios-icon.png",
        tintedImagePath: "./assets/variants/ios-tinted-icon.png",
      },
    },
    locales: {
      en: "./languages/variants/dev/en.json",
      pt: "./languages/variants/dev/pt.json",
      es: "./languages/variants/dev/es.json",
    },
  },
  preview: {
    name: `${appName} (Preview)`,
    package: `${packageName}.preview`,
    primaryColor: "#121113",
    splash: {
      imagePath: "./assets/variants/preview/splash.png",
      backgroundColor: "#121113",
    },
    icon: {
      android: {
        foregroundImagePath:
          "./assets/variants/preview/android-adaptive-icon-foreground.png",
        backgroundImagePath: undefined,
        monochromeImagePath: "./assets/variants/android-monochrome-icon.png",
        backgroundColor: "#121113",
      },
      ios: {
        imagePath: "./assets/variants/preview/ios-icon.png",
        tintedImagePath: "./assets/variants/ios-tinted-icon.png",
      },
    },
    locales: {
      en: "./languages/variants/preview/en.json",
      pt: "./languages/variants/preview/pt.json",
      es: "./languages/variants/preview/es.json",
    },
  },
  production: {
    name: appName,
    package: packageName,
    primaryColor: "#6e56cf",
    splash: {
      imagePath: "./assets/variants/prod/splash.png",
      backgroundColor: "#6e56cf",
    },
    icon: {
      android: {
        foregroundImagePath:
          "./assets/variants/prod/android-adaptive-icon-foreground.png",
        backgroundImagePath: undefined,
        monochromeImagePath: "./assets/variants/android-monochrome-icon.png",
        backgroundColor: "#6e56cf",
      },
      ios: {
        imagePath: "./assets/variants/prod/ios-icon.png",
        tintedImagePath: "./assets/variants/ios-tinted-icon.png",
      },
    },
    locales: {
      en: "./languages/variants/prod/en.json",
      pt: "./languages/variants/prod/pt.json",
      es: "./languages/variants/prod/es.json",
    },
  },
} as const;

const variant = variantConfig[buildVariant];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,

  name: variant.name,

  slug: name,
  version,
  scheme: name,

  platforms: ["ios", "android"],

  orientation: "default",
  userInterfaceStyle: "automatic",

  primaryColor: variant.primaryColor,

  icon: variant.icon.ios.imagePath,

  ios: {
    bundleIdentifier: variant.package,
    supportsTablet: true,
    icon: {
      light: variant.icon.ios.imagePath,
      tinted: variant.icon.ios.tintedImagePath,
    },
    infoPlist: {
      CFBundleAllowMixedLocalizations: true,
      ITSAppUsesNonExemptEncryption: false,
    },
  },

  android: {
    package: variant.package,
    adaptiveIcon: {
      foregroundImage: variant.icon.android.foregroundImagePath,
      backgroundImage: variant.icon.android.backgroundImagePath,
      monochromeImage: variant.icon.android.monochromeImagePath,
      backgroundColor: variant.icon.android.backgroundColor,
    },
  },

  locales: variant.locales,

  plugins: [
    ["expo-router"],
    ["expo-font"],
    ["expo-local-authentication"],
    [
      "expo-localization",
      {
        supportedLocales: {
          ios: ["en", "pt", "es"],
          android: ["en", "pt", "es"],
        },
      },
    ],
    ["expo-secure-store"],
    ["react-native-quick-crypto"],
    [
      "expo-dev-client",
      {
        launchMode: "launcher",
      },
    ],
    ["expo-status-bar"],
    [
      "expo-splash-screen",
      {
        android: {
          image: variant.splash.imagePath,
          backgroundColor: variant.splash.backgroundColor,
          resizeMode: "contain",
          imageWidth: 200,
        },
        ios: {
          image: variant.splash.imagePath,
          tabletImage: variant.splash.imagePath,
          backgroundColor: variant.splash.backgroundColor,
          resizeMode: "contain",
          imageWidth: 200,
        },
      },
    ],
    ["expo-quick-actions"],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    eas: {
      projectId: "be904ac7-2434-437b-a4ae-c5e9412d3168",
    },
    variant: buildVariant,
  },
});
