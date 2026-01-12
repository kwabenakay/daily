import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as LocalAuthentication from "expo-local-authentication";
import { useTheme, useReminder, useDiary } from "../../context";
import {
  t,
  getAvailableLocales,
  setLocale,
  getLocale,
} from "../../localization";
import Constants from "expo-constants";

export const SettingsScreen: React.FC = () => {
  const { colors, settings, setThemeMode, updateSettings } = useTheme();
  const { requestPermissions, hasPermission } = useReminder();
  const { lock } = useDiary();

  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    setBiometricAvailable(hasHardware && isEnrolled);
  };

  const handleThemeChange = (theme: "light" | "dark" | "system") => {
    setThemeMode(theme);
  };

  const handleLanguageChange = (languageCode: string) => {
    setLocale(languageCode);
    updateSettings({ language: languageCode });
    // Force re-render by updating a local state if needed
    Alert.alert(
      "Language Changed",
      "Please restart the app for the language change to take full effect."
    );
  };

  const handleNotificationsToggle = async (value: boolean) => {
    if (value) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          "Permission Required",
          "Please enable notifications in your device settings."
        );
        return;
      }
    }
    updateSettings({ notificationsEnabled: value });
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value && !biometricAvailable) {
      Alert.alert(
        "Biometric Not Available",
        "Please set up fingerprint or face ID in your device settings."
      );
      return;
    }

    if (value) {
      // Test biometric before enabling
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to enable biometric lock",
      });

      if (!result.success) {
        return;
      }
    }

    updateSettings({ biometricLockEnabled: value });
    if (value) {
      lock();
    }
  };

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        {title}
      </Text>
      <View style={[styles.sectionContent, { backgroundColor: colors.card }]}>
        {children}
      </View>
    </View>
  );

  const renderRow = (
    icon: string,
    title: string,
    value?: React.ReactNode,
    onPress?: () => void,
    showChevron?: boolean
  ) => (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: colors.primary + "20" },
        ]}
      >
        <Ionicons name={icon as any} size={20} color={colors.primary} />
      </View>
      <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
      {value}
      {showChevron && (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.textSecondary}
        />
      )}
    </TouchableOpacity>
  );

  const renderSwitch = (value: boolean, onToggle: (value: boolean) => void) => (
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: colors.border, true: colors.primary + "80" }}
      thumbColor={value ? colors.primary : colors.surface}
    />
  );

  const currentLocale = getLocale();
  const locales = getAvailableLocales();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {renderSection(
        t("settings.appearance"),
        <>
          {renderRow(
            "color-palette-outline",
            t("settings.theme"),
            <View style={styles.themeButtons}>
              {(["light", "dark", "system"] as const).map((theme) => (
                <TouchableOpacity
                  key={theme}
                  onPress={() => handleThemeChange(theme)}
                  style={[
                    styles.themeButton,
                    {
                      backgroundColor:
                        settings.theme === theme
                          ? colors.primary
                          : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.themeButtonText,
                      {
                        color:
                          settings.theme === theme ? "#FFFFFF" : colors.text,
                      },
                    ]}
                  >
                    {t(
                      `settings.theme${theme.charAt(0).toUpperCase() + theme.slice(1)}`
                    )}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          {renderRow(
            "language-outline",
            t("settings.language"),
            <View style={styles.languageButtons}>
              {locales.map((locale) => (
                <TouchableOpacity
                  key={locale.code}
                  onPress={() => handleLanguageChange(locale.code)}
                  style={[
                    styles.languageButton,
                    {
                      backgroundColor:
                        currentLocale === locale.code
                          ? colors.primary
                          : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.languageButtonText,
                      {
                        color:
                          currentLocale === locale.code
                            ? "#FFFFFF"
                            : colors.text,
                      },
                    ]}
                  >
                    {locale.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}

      {renderSection(
        t("settings.notifications"),
        <>
          {renderRow(
            "notifications-outline",
            t("settings.enableNotifications"),
            renderSwitch(
              Boolean(settings.notificationsEnabled),
              handleNotificationsToggle
            )
          )}
        </>
      )}

      {renderSection(
        t("settings.security"),
        <>
          {renderRow(
            "finger-print-outline",
            t("settings.biometricLock"),
            renderSwitch(
              Boolean(settings.biometricLockEnabled),
              handleBiometricToggle
            )
          )}
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {t("settings.biometricDescription")}
          </Text>
        </>
      )}

      {renderSection(
        t("settings.about"),
        <>
          {renderRow(
            "information-circle-outline",
            t("settings.version"),
            <Text style={[styles.versionText, { color: colors.textSecondary }]}>
              {Constants.expoConfig?.version || "1.0.0"}
            </Text>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.privacyNote, { color: colors.textSecondary }]}>
            {t("settings.privacyNote")}
          </Text>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 8,
    marginLeft: 16,
  },
  sectionContent: {
    borderRadius: 12,
    padding: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  rowTitle: {
    flex: 1,
    fontSize: 16,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  themeButtons: {
    flexDirection: "row",
  },
  themeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    marginLeft: 8,
  },
  themeButtonText: {
    fontSize: 12,
    fontWeight: "500",
  },
  languageButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  languageButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    marginLeft: 6,
    marginBottom: 4,
  },
  languageButtonText: {
    fontSize: 11,
    fontWeight: "500",
  },
  description: {
    fontSize: 12,
    marginTop: 8,
    lineHeight: 18,
    marginLeft: 48,
  },
  versionText: {
    fontSize: 14,
  },
  privacyNote: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 8,
  },
});
